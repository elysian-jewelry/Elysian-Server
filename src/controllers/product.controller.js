import mongoose from "mongoose";
import Product from "../models/product.js";
import HomeSection from "../models/homeSection.js";
import ProductCategory from "../models/productCategory.js";
import { getActiveSale, salePriceField } from "../services/sale.service.js";

export const getCategories = async (req, res, next) => {
  try {
    const managed = await ProductCategory.find({ is_active: true })
      .sort({ sort_order: 1, name: 1 })
      .select("name")
      .lean();
    return res.status(200).json(managed.map((c) => c.name));
  } catch (error) {
    console.error(error);
    return next(error);
  }
};

const loadHomeSection = async () => {
  const doc = await HomeSection.findOne({ key: "home" }).lean();
  return doc || { featured: [], new_arrivals: [] };
};

const VARIANT_SELECT = "_id attributes price stock_quantity description";

const hydrateProductIds = async (ids) => {
  if (!Array.isArray(ids) || ids.length === 0) return [];
  const products = await Product.find({ _id: { $in: ids } })
    .populate({ path: "images", select: "image_url is_primary sort_order", options: { sort: { sort_order: 1 } } })
    .populate({ path: "product_variants", select: VARIANT_SELECT });

  const byId = new Map(products.map((p) => [String(p._id), p]));
  return ids.map((id) => byId.get(String(id))).filter(Boolean);
};

export const getFeaturedProducts = async (req, res, next) => {
  try {
    const home = await loadHomeSection();
    const products = await hydrateProductIds(home.featured);
    return res.status(200).json(formatProductResponse(products, await getActiveSale()));
  } catch (error) {
    console.error("Error fetching featured products:", error);
    return next(error);
  }
};

export const getNewArrivalProducts = async (req, res, next) => {
  try {
    const home = await loadHomeSection();
    const products = await hydrateProductIds(home.new_arrivals);
    return res.status(200).json(formatProductResponse(products, await getActiveSale()));
  } catch (error) {
    console.error("Error fetching new arrivals:", error);
    return next(error);
  }
};

// Convert a Mongoose Map (or plain object) into a serializable plain object.
const attrsToObject = (m) => {
  if (!m) return {};
  if (m instanceof Map) return Object.fromEntries(m);
  return { ...m };
};

export const getProductsByType = async (req, res, next) => {
  try {
    const { type } = req.query;

    if (!type || typeof type !== "string") {
      return res.status(400).json({
        message: "type query parameter is required",
      });
    }

    const populateImages = { path: "images", select: "image_url is_primary sort_order", options: { sort: { sort_order: 1 } } };
    const populateVariants = { path: "product_variants", select: VARIANT_SELECT };

    const ordered = await Product.find({ type, sort_order: { $gt: 0 } })
      .populate(populateImages)
      .populate(populateVariants)
      .sort({ sort_order: 1 });

    const unordered = await Product.find({ type, sort_order: { $lte: 0 } })
      .populate(populateImages)
      .populate(populateVariants);

    const products = [...ordered, ...unordered];

    return res.status(200).json(formatProductResponse(products, await getActiveSale()));
  } catch (error) {
    console.error(error);
    next(error);
  }
};

/**
 * Products as the shop's pages receive them. `price` is always the regular
 * price; during a storewide sale every product and option also carries
 * `sale_price` (null otherwise), computed here by the same rule checkout
 * charges, so pages show the two prices without doing any math.
 */
const formatProductResponse = (productsRaw, sale = null) => {
  return productsRaw.map((product) => {
    const plain =
      typeof product.toObject === "function"
        ? product.toObject()
        : { ...product };

    // Images are already sorted by sort_order from the DB populate — no re-sorting needed.

    const variants = plain.product_variants?.length
      ? plain.product_variants.map((v) => ({
          variant_id: v._id,
          attributes: attrsToObject(v.attributes),
          description: v.description || "",
          price: v.price,
          sale_price: salePriceField(v.price, sale, plain._id, v._id),
          stock_quantity: v.stock_quantity,
        }))
      : [];

    delete plain.product_variants;

    if (variants.length > 0) {
      plain.variants = variants;
      delete plain.price; // remove product-level price if variants exist
    } else {
      plain.sale_price = salePriceField(plain.price, sale, plain._id, null);
    }

    // Ensure option_type is a string or null on the wire.
    plain.option_type = plain.option_type || null;

    plain.product_id = plain._id;
    delete plain._id;
    delete plain.__v;

    return plain;
  });
};

export const getAllProducts = async (req, res, next) => {
  try {
    const populateImages = {
  path: "images",
  select: "image_url is_primary sort_order",
  options: { sort: { sort_order: 1 } }
};
    const populateVariants = { path: "product_variants", select: VARIANT_SELECT };

    const ordered = await Product.find({ sort_order: { $gt: 0 } })
      .populate(populateImages)
      .populate(populateVariants)
      .sort({ sort_order: 1 });

    const unordered = await Product.find({ sort_order: { $lte: 0 } })
      .populate(populateImages)
      .populate(populateVariants);

    const products = [...ordered, ...unordered];

    res.status(200).json(formatProductResponse(products, await getActiveSale()));
  } catch (error) {
    console.error("Error fetching products:", error);
    next(error);
  }
};

export const getProductById = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(404).json({ message: "Product not found" });
    }

    const populateImages = {
      path: "images",
      select: "image_url is_primary sort_order",
      options: { sort: { sort_order: 1 } },
    };
    const populateVariants = {
      path: "product_variants",
      select: VARIANT_SELECT,
    };

    const product = await Product.findById(id)
      .populate(populateImages)
      .populate(populateVariants);

    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    const [formatted] = formatProductResponse([product], await getActiveSale());
    return res.status(200).json(formatted);
  } catch (error) {
    console.error("Error fetching product:", error);
    return next(error);
  }
};

const escapeHtml = (value) =>
  String(value ?? "").replace(/[&<>\"']/g, (character) => {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '\"': "&quot;",
      "'": "&#39;",
    };
    return entities[character];
  });

export const shareProduct = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(404).send("Product not found");
    }

    const product = await Product.findById(id).populate({
      path: "images",
      select: "image_url is_primary sort_order",
      options: { sort: { sort_order: 1 } },
    });

    if (!product) {
      return res.status(404).send("Product not found");
    }

    const storefrontUrl = `https://elysian-jewelry.com/item/${encodeURIComponent(id)}`;
    const shareUrl = `https://elysian-api.oa.r.appspot.com/share/product/${encodeURIComponent(id)}`;
    const primaryImage = product.images?.find((image) => image.is_primary) ?? product.images?.[0];
    const imageUrl = primaryImage?.image_url
      ? new URL(primaryImage.image_url, "https://elysian-jewelry.com").href
      : "";
    const title = `${product.name} | Elysian Jewelry`;
    const description = product.description || `Discover ${product.name} at Elysian Jewelry.`;
    const userAgent = req.get("user-agent") || "";
    const isPreviewCrawler = /whatsapp|facebookexternalhit|facebot|twitterbot|linkedinbot|slackbot|telegrambot|discordbot|googlebot|pinterest|skypeuripreview/i.test(userAgent);

    if (!isPreviewCrawler) {
      return res.redirect(302, storefrontUrl);
    }

    res.set("Cache-Control", "public, max-age=300");
    return res.type("html").send(`<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta property="og:type" content="product">
  <meta property="og:title" content="${escapeHtml(title)}">
  <meta property="og:description" content="${escapeHtml(description)}">
  <meta property="og:url" content="${escapeHtml(shareUrl)}">
  ${imageUrl ? `<meta property="og:image" content="${escapeHtml(imageUrl)}"><meta property="og:image:alt" content="${escapeHtml(product.name)}">` : ""}
  <meta name="twitter:card" content="${imageUrl ? "summary_large_image" : "summary"}">
  <meta name="twitter:title" content="${escapeHtml(title)}">
  <meta name="twitter:description" content="${escapeHtml(description)}">
  ${imageUrl ? `<meta name="twitter:image" content="${escapeHtml(imageUrl)}">` : ""}
  <title>${escapeHtml(title)}</title>
</head>
<body><a href="${escapeHtml(storefrontUrl)}">${escapeHtml(title)}</a></body>
</html>`);
  } catch (error) {
    console.error("Error creating product share preview:", error);
    return next(error);
  }
};
