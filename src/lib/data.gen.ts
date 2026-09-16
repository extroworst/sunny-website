// GENERATED FILE — do not edit by hand.
// Regenerate with: node scripts/generate-data.mjs
// Source: scripts/products-enriched.json (extracted from sunnyfootwear.in real catalog).

export type ProductGender = "Men" | "Women" | "Kids";

export type Product = {
  id: number;
  slug: string;
  name: string;
  price: number;
  mrp?: number;
  gender: ProductGender;
  type: string;
  colors: string[];
  sizes: string[];
  description: string;
  images: string[];
  image: string;
  hoverImage: string;
  badge?: "New" | "Best";
  isNew: boolean;
  bestseller: boolean;
  /** Homepage / merchandising featured flag (admin-managed). */
  featured?: boolean;
  /** Higher values sort first among active products on the storefront. */
  priority?: number;
  /**
   * Per-size stock for admin-managed (D1) products. Keyed by the raw size
   * string used in `sizes`. Absent on static catalog products, which are
   * treated as always in stock. A zero value means that specific size is
   * sold out; when every size is zero (or the map is empty) the product is
   * OUT OF STOCK.
   */
  stockBySize?: Record<string, number>;
};

export const products: Product[] = [
  {
    "id": 163,
    "slug": "Kids-Shoes-NUK-05",
    "name": "Kids Shoes NUK-05",
    "price": 609,
    "gender": "Kids",
    "type": "Shoes",
    "colors": [
      "sky",
      "navy",
      "green"
    ],
    "sizes": [
      "11UK_ K",
      "12UK_ K",
      "13UK_ K",
      "1_UK",
      "2 UK",
      "3 UK",
      "4 UK",
      "5 UK"
    ],
    "description": "Everyday style with a cushioned, breathable feel and a durable outsole that keeps up.",
    "images": [
      "/products/163/163_20251209223721_4660_product_img.webp",
      "/products/163/163_20251209223724_7188_product_img.webp",
      "/products/163/163_20251209223729_8330_product_img.webp"
    ],
    "image": "/products/163/163_20251209223721_4660_product_img.webp",
    "hoverImage": "/products/163/163_20251209223724_7188_product_img.webp",
    "badge": "Best",
    "isNew": true,
    "bestseller": true
  },
  {
    "id": 162,
    "slug": "Kids-Shoes-NUK-04",
    "name": "Kids Shoes NUK-04",
    "price": 500,
    "gender": "Kids",
    "type": "Shoes",
    "colors": [
      "offwhite",
      "black"
    ],
    "sizes": [
      "6UK_ K",
      "7UK_ K",
      "8UK_ K",
      "9UK_ K",
      "10UK_ K"
    ],
    "description": "Everyday style with a cushioned, breathable feel and a durable outsole that keeps up.",
    "images": [
      "/products/162/162_20251209223418_7390_product_img.webp",
      "/products/162/162_20251209223422_4195_product_img.webp",
      "/products/162/162_20251209223425_9509_product_img.webp"
    ],
    "image": "/products/162/162_20251209223418_7390_product_img.webp",
    "hoverImage": "/products/162/162_20251209223422_4195_product_img.webp",
    "badge": "New",
    "isNew": true,
    "bestseller": false
  },
  {
    "id": 161,
    "slug": "Kids-Shoes-NUK-03",
    "name": "Kids Shoes NUK-03",
    "price": 500,
    "gender": "Kids",
    "type": "Shoes",
    "colors": [
      "grey",
      "purple"
    ],
    "sizes": [
      "6UK_ K",
      "7UK_ K",
      "8UK_ K",
      "9UK_ K",
      "10UK_ K"
    ],
    "description": "Everyday style with a cushioned, breathable feel and a durable outsole that keeps up.",
    "images": [
      "/products/161/161_20251209223040_8843_product_img.webp",
      "/products/161/161_20251209223043_9931_product_img.webp",
      "/products/161/161_20251209223047_1281_product_img.webp"
    ],
    "image": "/products/161/161_20251209223040_8843_product_img.webp",
    "hoverImage": "/products/161/161_20251209223043_9931_product_img.webp",
    "badge": "New",
    "isNew": true,
    "bestseller": false
  },
  {
    "id": 160,
    "slug": "Kids-Shoes-NUK-02",
    "name": "Kids Shoes NUK-02",
    "price": 475,
    "gender": "Kids",
    "type": "Shoes",
    "colors": [
      "multi",
      "white"
    ],
    "sizes": [
      "6UK_ K",
      "7UK_ K",
      "8UK_ K",
      "9UK_ K",
      "10UK_ K"
    ],
    "description": "Everyday style with a cushioned, breathable feel and a durable outsole that keeps up.",
    "images": [
      "/products/160/160_20251209222331_4730_product_img.webp",
      "/products/160/160_20251209222336_6447_product_img.webp",
      "/products/160/160_20251209222340_4512_product_img.webp"
    ],
    "image": "/products/160/160_20251209222331_4730_product_img.webp",
    "hoverImage": "/products/160/160_20251209222336_6447_product_img.webp",
    "badge": "New",
    "isNew": true,
    "bestseller": false
  },
  {
    "id": 158,
    "slug": "Women-Shoes-NUL-02",
    "name": "Women Shoes NUL-02",
    "price": 713,
    "gender": "Women",
    "type": "Shoes",
    "colors": [
      "white-pink",
      "white-sky"
    ],
    "sizes": [
      "4 UK",
      "5 UK",
      "6 UK",
      "7 UK",
      "8 UK"
    ],
    "description": "Everyday style with a cushioned, breathable feel and a durable outsole that keeps up.",
    "images": [
      "/products/158/158_20251209221847_3713_product_img.webp",
      "/products/158/158_20251209221850_4537_product_img.webp",
      "/products/158/158_20251209221854_9033_product_img.webp"
    ],
    "image": "/products/158/158_20251209221847_3713_product_img.webp",
    "hoverImage": "/products/158/158_20251209221850_4537_product_img.webp",
    "badge": "Best",
    "isNew": true,
    "bestseller": true
  },
  {
    "id": 153,
    "slug": "Men-Shoes-NU-01",
    "name": "Men Shoes NU-01",
    "price": 856,
    "gender": "Men",
    "type": "Shoes",
    "colors": [
      "white-black",
      "white-brown"
    ],
    "sizes": [
      "6 UK",
      "7 UK",
      "8 UK",
      "9 UK",
      "10 UK"
    ],
    "description": "Everyday style with a cushioned, breathable feel and a durable outsole that keeps up.",
    "images": [
      "/products/153/153_20251209221324_9982_product_img.webp",
      "/products/153/153_20251209221329_4453_product_img.webp",
      "/products/153/153_20251209221334_8845_product_img.webp"
    ],
    "image": "/products/153/153_20251209221324_9982_product_img.webp",
    "hoverImage": "/products/153/153_20251209221329_4453_product_img.webp",
    "badge": "Best",
    "isNew": true,
    "bestseller": true
  },
  {
    "id": 133,
    "slug": "Kids-Crocs-CL-01",
    "name": "Kids Crocs CL-01",
    "price": 188,
    "gender": "Kids",
    "type": "Crocs",
    "colors": [
      "beige"
    ],
    "sizes": [
      "8UK_ K",
      "9UK_ K",
      "10UK_ K",
      "11UK_ K",
      "12UK_ K",
      "13UK_ K"
    ],
    "description": "Classic, easy-wear comfort — lightweight and breathable for all-day wear.",
    "images": [
      "/products/133/133_20251209230502_1600_product_img.webp",
      "/products/133/133_20251209230514_5648_product_img.webp",
      "/products/133/133_20251209230527_2819_product_img.webp",
      "/products/133/133_20251209230530_1358_product_img.webp",
      "/products/133/133_20251209230534_5866_product_img.webp"
    ],
    "image": "/products/133/133_20251209230502_1600_product_img.webp",
    "hoverImage": "/products/133/133_20251209230514_5648_product_img.webp",
    "badge": "New",
    "isNew": true,
    "bestseller": false
  },
  {
    "id": 127,
    "slug": "Women-Sliders-SLG-289",
    "name": "Women Sliders SLG-289",
    "price": 189,
    "gender": "Women",
    "type": "Sliders",
    "colors": [
      "cream",
      "skyblue-navyblue"
    ],
    "sizes": [
      "4 UK",
      "5 UK",
      "6 UK",
      "7 UK",
      "8 UK"
    ],
    "description": "Easy slip-on comfort. Cushioned, breathable and built for the long, relaxed days in between.",
    "images": [
      "/products/127/127_20251116151428_7079_product_img.webp",
      "/products/127/127_20251116151429_9527_product_img.webp",
      "/products/127/127_20251116151430_2167_product_img.webp",
      "/products/127/127_20251116151430_2534_product_img.webp"
    ],
    "image": "/products/127/127_20251116151428_7079_product_img.webp",
    "hoverImage": "/products/127/127_20251116151429_9527_product_img.webp",
    "badge": "Best",
    "isNew": true,
    "bestseller": true
  },
  {
    "id": 122,
    "slug": "Women-Sliders-SLG-267",
    "name": "Women Sliders SLG-267",
    "price": 177,
    "gender": "Women",
    "type": "Sliders",
    "colors": [
      "onion-brown",
      "olive-green",
      "pink",
      "skyblue"
    ],
    "sizes": [
      "3 UK",
      "4 UK",
      "5 UK",
      "6 UK",
      "7 UK",
      "8 UK"
    ],
    "description": "Easy slip-on comfort. Cushioned, breathable and built for the long, relaxed days in between.",
    "images": [
      "/products/122/122_20251019175243_1596_product_img.webp",
      "/products/122/122_20251019175244_6930_product_img.webp",
      "/products/122/122_20251019175244_6894_product_img.webp",
      "/products/122/122_20251019175245_4640_product_img.webp",
      "/products/122/122_20251019175246_1049_product_img.webp",
      "/products/122/122_20251019175246_5742_product_img.webp",
      "/products/122/122_20251019175247_1592_product_img.webp",
      "/products/122/122_20251019175248_4752_product_img.webp",
      "/products/122/122_20251019175248_8814_product_img.webp"
    ],
    "image": "/products/122/122_20251019175243_1596_product_img.webp",
    "hoverImage": "/products/122/122_20251019175244_6930_product_img.webp",
    "badge": "New",
    "isNew": true,
    "bestseller": false
  },
  {
    "id": 119,
    "slug": "Women-Sliders-SLG-242",
    "name": "Women Sliders SLG-242",
    "price": 166,
    "gender": "Women",
    "type": "Sliders",
    "colors": [
      "navy-grey",
      "olive-green",
      "pink"
    ],
    "sizes": [
      "4 UK",
      "5 UK",
      "6 UK",
      "7 UK",
      "8 UK"
    ],
    "description": "Easy slip-on comfort. Cushioned, breathable and built for the long, relaxed days in between.",
    "images": [
      "/products/119/119_20251116150722_3644_product_img.webp",
      "/products/119/119_20251116150723_2365_product_img.webp",
      "/products/119/119_20251116150723_9021_product_img.webp",
      "/products/119/119_20251116150724_1631_product_img.webp",
      "/products/119/119_20251116150725_9392_product_img.webp",
      "/products/119/119_20251116150725_4258_product_img.webp",
      "/products/119/119_20251116150726_3114_product_img.webp",
      "/products/119/119_20251116150727_2567_product_img.webp"
    ],
    "image": "/products/119/119_20251116150722_3644_product_img.webp",
    "hoverImage": "/products/119/119_20251116150723_2365_product_img.webp",
    "badge": "New",
    "isNew": true,
    "bestseller": false
  },
  {
    "id": 115,
    "slug": "Women-Sliders-SLG-229",
    "name": "Women Sliders SLG-229",
    "price": 204,
    "gender": "Women",
    "type": "Sliders",
    "colors": [
      "navy-pink",
      "onion-brown",
      "olive-green"
    ],
    "sizes": [
      "4 UK",
      "5 UK",
      "6 UK",
      "7 UK",
      "8 UK"
    ],
    "description": "Easy slip-on comfort. Cushioned, breathable and built for the long, relaxed days in between.",
    "images": [
      "/products/115/115_20251116150325_1593_product_img.webp",
      "/products/115/115_20251116150326_6007_product_img.webp",
      "/products/115/115_20251116150326_8306_product_img.webp",
      "/products/115/115_20251116150327_7441_product_img.webp",
      "/products/115/115_20251116150328_7445_product_img.webp",
      "/products/115/115_20251116150328_2839_product_img.webp",
      "/products/115/115_20251116150329_5661_product_img.webp",
      "/products/115/115_20251116150329_7753_product_img.webp"
    ],
    "image": "/products/115/115_20251116150325_1593_product_img.webp",
    "hoverImage": "/products/115/115_20251116150326_6007_product_img.webp",
    "badge": "New",
    "isNew": true,
    "bestseller": false
  },
  {
    "id": 113,
    "slug": "Women-Sliders-SLG-222",
    "name": "Women Sliders SLG-222",
    "price": 170,
    "gender": "Women",
    "type": "Sliders",
    "colors": [
      "olive-green",
      "onion-brown",
      "pink",
      "blue"
    ],
    "sizes": [
      "4 UK",
      "5 UK",
      "6 UK",
      "7 UK",
      "8 UK"
    ],
    "description": "Easy slip-on comfort. Cushioned, breathable and built for the long, relaxed days in between.",
    "images": [
      "/products/113/113_20251116144317_8584_product_img.webp",
      "/products/113/113_20251116144318_7839_product_img.webp",
      "/products/113/113_20251116144319_5800_product_img.webp",
      "/products/113/113_20251116144319_1904_product_img.webp",
      "/products/113/113_20251116144320_5046_product_img.webp",
      "/products/113/113_20251116144321_7066_product_img.webp",
      "/products/113/113_20251116144321_9525_product_img.webp",
      "/products/113/113_20251116144322_8618_product_img.webp",
      "/products/113/113_20251116144323_5731_product_img.webp",
      "/products/113/113_20251116144323_2577_product_img.webp",
      "/products/113/113_20251116144324_4252_product_img.webp"
    ],
    "image": "/products/113/113_20251116144317_8584_product_img.webp",
    "hoverImage": "/products/113/113_20251116144318_7839_product_img.webp",
    "isNew": false,
    "bestseller": false
  },
  {
    "id": 111,
    "slug": "Men-Sliders-SL-295",
    "name": "Men Sliders SL-295",
    "price": 262,
    "gender": "Men",
    "type": "Sliders",
    "colors": [
      "black-red",
      "black-white",
      "mehandi-black",
      "navyblue-skyblue"
    ],
    "sizes": [
      "6 UK",
      "7 UK",
      "8 UK",
      "9 UK",
      "10 UK"
    ],
    "description": "Easy slip-on comfort. Cushioned, breathable and built for the long, relaxed days in between.",
    "images": [
      "/products/111/111_20250606104055_7867_product_img.webp",
      "/products/111/111_20250606104056_6014_product_img.webp",
      "/products/111/111_20250606104057_2694_product_img.webp",
      "/products/111/111_20250606104058_6590_product_img.webp",
      "/products/111/111_20250606104058_3819_product_img.webp",
      "/products/111/111_20250606104059_5043_product_img.webp"
    ],
    "image": "/products/111/111_20250606104055_7867_product_img.webp",
    "hoverImage": "/products/111/111_20250606104056_6014_product_img.webp",
    "isNew": false,
    "bestseller": true
  },
  {
    "id": 110,
    "slug": "Men-Sliders-SL-270",
    "name": "Men Sliders SL-270",
    "price": 271,
    "gender": "Men",
    "type": "Sliders",
    "colors": [
      "black-red",
      "black-white",
      "mehandi-black",
      "navyblue-skyblue"
    ],
    "sizes": [
      "6 UK",
      "7 UK",
      "8 UK",
      "9 UK",
      "10 UK"
    ],
    "description": "Easy slip-on comfort. Cushioned, breathable and built for the long, relaxed days in between.",
    "images": [
      "/products/110/110_20250605130659_product_img.webp",
      "/products/110/110_20250605130700_product_img.webp",
      "/products/110/110_20250605130701_product_img.webp",
      "/products/110/110_20250605130702_product_img.webp"
    ],
    "image": "/products/110/110_20250605130659_product_img.webp",
    "hoverImage": "/products/110/110_20250605130700_product_img.webp",
    "isNew": false,
    "bestseller": false
  },
  {
    "id": 109,
    "slug": "Men-Sliders-SL-232",
    "name": "Men Sliders SL-232",
    "price": 230,
    "gender": "Men",
    "type": "Sliders",
    "colors": [
      "black",
      "brown"
    ],
    "sizes": [
      "6 UK",
      "7 UK",
      "8 UK",
      "9 UK",
      "10 UK"
    ],
    "description": "Easy slip-on comfort. Cushioned, breathable and built for the long, relaxed days in between.",
    "images": [
      "/products/109/109_20250606103923_6891_product_img.webp",
      "/products/109/109_20250606103923_8696_product_img.webp",
      "/products/109/109_20250606103924_2630_product_img.webp"
    ],
    "image": "/products/109/109_20250606103923_6891_product_img.webp",
    "hoverImage": "/products/109/109_20250606103923_8696_product_img.webp",
    "isNew": false,
    "bestseller": false
  },
  {
    "id": 108,
    "slug": "Men-Sliders-SL-149",
    "name": "Men Sliders SL-149",
    "price": 198,
    "gender": "Men",
    "type": "Sliders",
    "colors": [
      "navy-yellow",
      "black-red"
    ],
    "sizes": [
      "6 UK",
      "7 UK",
      "8 UK",
      "9 UK",
      "10 UK"
    ],
    "description": "Easy slip-on comfort. Cushioned, breathable and built for the long, relaxed days in between.",
    "images": [
      "/products/108/108_20250605170800_6635_product_img.webp",
      "/products/108/108_20250605170801_2335_product_img.webp",
      "/products/108/108_20250605170802_6300_product_img.webp",
      "/products/108/108_20250605170803_2377_product_img.webp",
      "/products/108/108_20250605170804_7132_product_img.webp",
      "/products/108/108_20250605170805_8715_product_img.webp",
      "/products/108/108_20250605170806_2533_product_img.webp",
      "/products/108/108_20250605170807_8580_product_img.webp",
      "/products/108/108_20250605170807_5978_product_img.webp"
    ],
    "image": "/products/108/108_20250605170800_6635_product_img.webp",
    "hoverImage": "/products/108/108_20250605170801_2335_product_img.webp",
    "isNew": false,
    "bestseller": false
  },
  {
    "id": 107,
    "slug": "Men-Sliders-SL-215",
    "name": "Men Sliders SL-215",
    "price": 189,
    "gender": "Men",
    "type": "Sliders",
    "colors": [
      "navy-yellow",
      "black-red",
      "black-tan"
    ],
    "sizes": [
      "6 UK",
      "7 UK",
      "8 UK",
      "9 UK",
      "10 UK"
    ],
    "description": "Easy slip-on comfort. Cushioned, breathable and built for the long, relaxed days in between.",
    "images": [
      "/products/107/107_20250606102953_4693_product_img.webp",
      "/products/107/107_20250606102954_2248_product_img.webp",
      "/products/107/107_20250606102956_1527_product_img.webp"
    ],
    "image": "/products/107/107_20250606102953_4693_product_img.webp",
    "hoverImage": "/products/107/107_20250606102954_2248_product_img.webp",
    "isNew": false,
    "bestseller": false
  },
  {
    "id": 106,
    "slug": "Men-Sliders-SL-214",
    "name": "Men Sliders SL-214",
    "price": 312,
    "gender": "Men",
    "type": "Sliders",
    "colors": [
      "beige-brown",
      "beige-black"
    ],
    "sizes": [
      "6 UK",
      "7 UK",
      "8 UK",
      "9 UK",
      "10 UK"
    ],
    "description": "Easy slip-on comfort. Cushioned, breathable and built for the long, relaxed days in between.",
    "images": [
      "/products/106/106_20250606102759_5613_product_img.webp",
      "/products/106/106_20250606102800_6657_product_img.webp",
      "/products/106/106_20250606102800_4224_product_img.webp",
      "/products/106/106_20250606102801_5631_product_img.webp"
    ],
    "image": "/products/106/106_20250606102759_5613_product_img.webp",
    "hoverImage": "/products/106/106_20250606102800_6657_product_img.webp",
    "isNew": false,
    "bestseller": false
  },
  {
    "id": 105,
    "slug": "Men-Sliders-SL-213",
    "name": "Men Sliders SL-213",
    "price": 303,
    "gender": "Men",
    "type": "Sliders",
    "colors": [
      "black"
    ],
    "sizes": [
      "6 UK",
      "7 UK",
      "8 UK",
      "9 UK",
      "10 UK"
    ],
    "description": "Easy slip-on comfort. Cushioned, breathable and built for the long, relaxed days in between.",
    "images": [
      "/products/105/105_20251128232833_8754_product_img.webp",
      "/products/105/105_20251128232834_4194_product_img.webp",
      "/products/105/105_20251128232902_7996_product_img.webp"
    ],
    "image": "/products/105/105_20251128232833_8754_product_img.webp",
    "hoverImage": "/products/105/105_20251128232834_4194_product_img.webp",
    "isNew": false,
    "bestseller": false
  },
  {
    "id": 104,
    "slug": "Men-Sliders-SL-212",
    "name": "Men Sliders SL-212",
    "price": 280,
    "gender": "Men",
    "type": "Sliders",
    "colors": [
      "black",
      "black-tan"
    ],
    "sizes": [
      "6 UK",
      "7 UK",
      "8 UK",
      "9 UK",
      "10 UK"
    ],
    "description": "Easy slip-on comfort. Cushioned, breathable and built for the long, relaxed days in between.",
    "images": [
      "/products/104/104_20250606102217_3405_product_img.webp",
      "/products/104/104_20250606102218_5027_product_img.webp",
      "/products/104/104_20250606102218_5088_product_img.webp"
    ],
    "image": "/products/104/104_20250606102217_3405_product_img.webp",
    "hoverImage": "/products/104/104_20250606102218_5027_product_img.webp",
    "isNew": false,
    "bestseller": false
  },
  {
    "id": 103,
    "slug": "Men-Sliders-SL-211",
    "name": "Men Sliders SL-211",
    "price": 213,
    "gender": "Men",
    "type": "Sliders",
    "colors": [
      "blue",
      "black",
      "mouse"
    ],
    "sizes": [
      "6 UK",
      "7 UK",
      "8 UK",
      "9 UK",
      "10 UK"
    ],
    "description": "Easy slip-on comfort. Cushioned, breathable and built for the long, relaxed days in between.",
    "images": [
      "/products/103/103_20250606101818_7788_product_img.webp",
      "/products/103/103_20250606101818_6700_product_img.webp"
    ],
    "image": "/products/103/103_20250606101818_7788_product_img.webp",
    "hoverImage": "/products/103/103_20250606101818_6700_product_img.webp",
    "isNew": false,
    "bestseller": false
  },
  {
    "id": 102,
    "slug": "Men-Sliders-SL-204",
    "name": "Men Sliders SL-204",
    "price": 189,
    "gender": "Men",
    "type": "Sliders",
    "colors": [
      "blue",
      "black"
    ],
    "sizes": [
      "6 UK",
      "7 UK",
      "8 UK",
      "9 UK",
      "10 UK"
    ],
    "description": "Easy slip-on comfort. Cushioned, breathable and built for the long, relaxed days in between.",
    "images": [
      "/products/102/102_20250606101702_5533_product_img.webp",
      "/products/102/102_20250606101703_7577_product_img.webp"
    ],
    "image": "/products/102/102_20250606101702_5533_product_img.webp",
    "hoverImage": "/products/102/102_20250606101703_7577_product_img.webp",
    "isNew": false,
    "bestseller": false
  },
  {
    "id": 101,
    "slug": "Men-Sliders-SL-202",
    "name": "Men Sliders SL-202",
    "price": 189,
    "gender": "Men",
    "type": "Sliders",
    "colors": [
      "blue",
      "black"
    ],
    "sizes": [
      "6 UK",
      "7 UK",
      "8 UK",
      "9 UK",
      "10 UK"
    ],
    "description": "Easy slip-on comfort. Cushioned, breathable and built for the long, relaxed days in between.",
    "images": [
      "/products/101/101_20250606101042_3012_product_img.webp",
      "/products/101/101_20250606101042_9280_product_img.webp",
      "/products/101/101_20250606101043_8950_product_img.webp",
      "/products/101/101_20250606101044_5525_product_img.webp"
    ],
    "image": "/products/101/101_20250606101042_3012_product_img.webp",
    "hoverImage": "/products/101/101_20250606101042_9280_product_img.webp",
    "isNew": false,
    "bestseller": false
  },
  {
    "id": 100,
    "slug": "Kids-Sliders-SL-202",
    "name": "Kids Sliders SL-202",
    "price": 159,
    "gender": "Kids",
    "type": "Sliders",
    "colors": [
      "blue",
      "black"
    ],
    "sizes": [
      "2 UK",
      "3 UK",
      "4 UK",
      "5 UK"
    ],
    "description": "Easy slip-on comfort. Cushioned, breathable and built for the long, relaxed days in between.",
    "images": [
      "/products/100/100_20250606101135_8557_product_img.webp",
      "/products/100/100_20250606101135_7589_product_img.webp",
      "/products/100/100_20250606101136_5546_product_img.webp"
    ],
    "image": "/products/100/100_20250606101135_8557_product_img.webp",
    "hoverImage": "/products/100/100_20250606101135_7589_product_img.webp",
    "isNew": false,
    "bestseller": false
  },
  {
    "id": 99,
    "slug": "Kids-Girls-School-Shoes-NU-555",
    "name": "Kids Girls School Shoes NU-555",
    "price": 535,
    "gender": "Kids",
    "type": "Girls School Shoes",
    "colors": [
      "black"
    ],
    "sizes": [
      "8UK_ K",
      "9UK_ K",
      "10UK_ K",
      "11UK_ K",
      "12UK_ K",
      "13UK_ K",
      "1 UK",
      "2 UK",
      "3 UK",
      "4 UK",
      "5 UK",
      "6 UK",
      "7 UK",
      "8 UK",
      "9 UK",
      "10 UK"
    ],
    "description": "School-day ready. A durable outsole and cushioned comfort built to go the distance.",
    "images": [
      "/products/99/99_20250606110712_6230_product_img.webp",
      "/products/99/99_20250606110716_6997_product_img.webp"
    ],
    "image": "/products/99/99_20250606110712_6230_product_img.webp",
    "hoverImage": "/products/99/99_20250606110716_6997_product_img.webp",
    "isNew": false,
    "bestseller": false
  },
  {
    "id": 97,
    "slug": "Kids-Girls-School-Shoes-MAX-SUPER-GOLA",
    "name": "Kids Girls School Shoes MAX SUPER GOLA",
    "price": 330,
    "gender": "Kids",
    "type": "Girls School Shoes",
    "colors": [
      "black",
      "white",
      "brown"
    ],
    "sizes": [
      "8UK_ K",
      "9UK_ K",
      "10UK_ K",
      "11UK_ K",
      "12UK_ K",
      "13UK_ K",
      "1 UK",
      "2 UK",
      "3 UK",
      "4 UK",
      "5 UK",
      "6 UK",
      "7 UK",
      "8 UK",
      "9 UK",
      "10 UK"
    ],
    "description": "School-day ready. A durable outsole and cushioned comfort built to go the distance.",
    "images": [
      "/products/97/97_20250606110525_1978_product_img.webp"
    ],
    "image": "/products/97/97_20250606110525_1978_product_img.webp",
    "hoverImage": "/products/97/97_20250606110525_1978_product_img.webp",
    "isNew": false,
    "bestseller": true
  },
  {
    "id": 96,
    "slug": "Kids-Boys-School-Shoes-MAX-SUPER-GOLA",
    "name": "Kids Boys School Shoes MAX SUPER GOLA",
    "price": 330,
    "gender": "Kids",
    "type": "Boys School Shoes",
    "colors": [
      "black",
      "white",
      "brown"
    ],
    "sizes": [
      "8UK_ K",
      "9UK_ K",
      "10UK_ K",
      "11UK_ K",
      "12UK_ K",
      "13UK_ K",
      "1 UK",
      "2 UK",
      "3 UK",
      "4 UK",
      "5 UK",
      "6 UK",
      "7 UK",
      "8 UK",
      "9 UK",
      "10 UK"
    ],
    "description": "School-day ready. A durable outsole and cushioned comfort built to go the distance.",
    "images": [
      "/products/96/96_20250606110612_6510_product_img.webp"
    ],
    "image": "/products/96/96_20250606110612_6510_product_img.webp",
    "hoverImage": "/products/96/96_20250606110612_6510_product_img.webp",
    "isNew": false,
    "bestseller": true
  },
  {
    "id": 95,
    "slug": "Kids-Girls-School-Shoes-MAX-GOLA",
    "name": "Kids Girls School Shoes MAX GOLA",
    "price": 316,
    "gender": "Kids",
    "type": "Girls School Shoes",
    "colors": [
      "black",
      "white",
      "brown"
    ],
    "sizes": [
      "8UK_ K",
      "9UK_ K",
      "10UK_ K",
      "11UK_ K",
      "12UK_ K",
      "13UK_ K",
      "1 UK",
      "2 UK",
      "3 UK",
      "4 UK",
      "5 UK",
      "6 UK",
      "7 UK",
      "8 UK",
      "9 UK",
      "10 UK"
    ],
    "description": "School-day ready. A durable outsole and cushioned comfort built to go the distance.",
    "images": [
      "/products/95/95_20250606110338_3190_product_img.webp"
    ],
    "image": "/products/95/95_20250606110338_3190_product_img.webp",
    "hoverImage": "/products/95/95_20250606110338_3190_product_img.webp",
    "isNew": false,
    "bestseller": false
  },
  {
    "id": 94,
    "slug": "Kids-Boys-School-Shoes-MAX-GOLA",
    "name": "Kids Boys School Shoes MAX GOLA",
    "price": 316,
    "gender": "Kids",
    "type": "Boys School Shoes",
    "colors": [
      "black",
      "white",
      "brown"
    ],
    "sizes": [
      "8UK_ K",
      "9UK_ K",
      "10UK_ K",
      "11UK_ K",
      "12UK_ K",
      "13UK_ K",
      "1 UK",
      "2 UK",
      "3 UK",
      "4 UK",
      "5 UK",
      "6 UK",
      "7 UK",
      "8 UK",
      "9 UK",
      "10 UK"
    ],
    "description": "School-day ready. A durable outsole and cushioned comfort built to go the distance.",
    "images": [
      "/products/94/94_20250606110427_6274_product_img.webp"
    ],
    "image": "/products/94/94_20250606110427_6274_product_img.webp",
    "hoverImage": "/products/94/94_20250606110427_6274_product_img.webp",
    "isNew": false,
    "bestseller": true
  },
  {
    "id": 93,
    "slug": "Kids-Girls-School-Shoes-SUPER-GOLA",
    "name": "Kids Girls School Shoes SUPER GOLA",
    "price": 296,
    "gender": "Kids",
    "type": "Girls School Shoes",
    "colors": [
      "black",
      "white",
      "brown"
    ],
    "sizes": [
      "5UK_ K",
      "6UK_ K",
      "7UK_ K",
      "8UK_ K",
      "9UK_ K",
      "10UK_ K",
      "11UK_ K",
      "12UK_ K",
      "13UK_ K",
      "1 UK",
      "2 UK",
      "3 UK",
      "4 UK",
      "5 UK",
      "6 UK",
      "7 UK",
      "8 UK",
      "9 UK",
      "10 UK",
      "11 UK"
    ],
    "description": "School-day ready. A durable outsole and cushioned comfort built to go the distance.",
    "images": [
      "/products/93/93_20250606110820_4853_product_img.webp"
    ],
    "image": "/products/93/93_20250606110820_4853_product_img.webp",
    "hoverImage": "/products/93/93_20250606110820_4853_product_img.webp",
    "isNew": false,
    "bestseller": false
  },
  {
    "id": 91,
    "slug": "Kids-Girls-School-Shoes-726--GOLA-",
    "name": "Kids Girls School Shoes 726 (GOLA)",
    "price": 282,
    "gender": "Kids",
    "type": "Girls School Shoes",
    "colors": [
      "black",
      "white",
      "brown"
    ],
    "sizes": [
      "5UK_ K",
      "6UK_ K",
      "7UK_ K",
      "8UK_ K",
      "9UK_ K",
      "10UK_ K",
      "11UK_ K",
      "12UK_ K",
      "13UK_ K",
      "1 UK",
      "2 UK",
      "3 UK",
      "4 UK",
      "5 UK",
      "6 UK",
      "7 UK",
      "8 UK",
      "9 UK",
      "10 UK",
      "11 UK"
    ],
    "description": "School-day ready. A durable outsole and cushioned comfort built to go the distance.",
    "images": [
      "/products/91/91_20250606110133_2110_product_img.webp",
      "/products/91/91_20250606110133_3274_product_img.webp",
      "/products/91/91_20250606110134_1142_product_img.webp",
      "/products/91/91_20250606110134_7827_product_img.webp",
      "/products/91/91_20250606110135_4289_product_img.webp",
      "/products/91/91_20250606110136_7801_product_img.webp",
      "/products/91/91_20250606110136_5626_product_img.webp"
    ],
    "image": "/products/91/91_20250606110133_2110_product_img.webp",
    "hoverImage": "/products/91/91_20250606110133_3274_product_img.webp",
    "isNew": false,
    "bestseller": false
  },
  {
    "id": 90,
    "slug": "Kids-Boys-School-Shoes-726--GOLA-",
    "name": "Kids Boys School Shoes 726 (GOLA)",
    "price": 282,
    "gender": "Kids",
    "type": "Boys School Shoes",
    "colors": [
      "black",
      "white",
      "brown"
    ],
    "sizes": [
      "5UK_ K",
      "6UK_ K",
      "7UK_ K",
      "8UK_ K",
      "9UK_ K",
      "10UK_ K",
      "11UK_ K",
      "12UK_ K",
      "13UK_ K",
      "1 UK",
      "2 UK",
      "3 UK",
      "4 UK",
      "5 UK",
      "6 UK",
      "7 UK",
      "8 UK",
      "9 UK",
      "10 UK",
      "11 UK"
    ],
    "description": "School-day ready. A durable outsole and cushioned comfort built to go the distance.",
    "images": [
      "/products/90/90_20250606110237_3443_product_img.webp",
      "/products/90/90_20250606110238_9220_product_img.webp",
      "/products/90/90_20250606110238_6011_product_img.webp",
      "/products/90/90_20250606110239_8600_product_img.webp",
      "/products/90/90_20250606110240_4301_product_img.webp",
      "/products/90/90_20250606110240_4120_product_img.webp",
      "/products/90/90_20250606110241_9377_product_img.webp"
    ],
    "image": "/products/90/90_20250606110237_3443_product_img.webp",
    "hoverImage": "/products/90/90_20250606110238_9220_product_img.webp",
    "isNew": false,
    "bestseller": false
  },
  {
    "id": 89,
    "slug": "Kids-Girls-School-Shoes-TENNIS",
    "name": "Kids Girls School Shoes TENNIS",
    "price": 286,
    "gender": "Kids",
    "type": "Girls School Shoes",
    "colors": [
      "black",
      "white"
    ],
    "sizes": [
      "8UK_ K",
      "9UK_ K",
      "10UK_ K",
      "11UK_ K",
      "12UK_ K",
      "13UK_ K",
      "1 UK",
      "2 UK",
      "3 UK",
      "4 UK",
      "5 UK",
      "6 UK",
      "7 UK",
      "8 UK",
      "9 UK",
      "10 UK",
      "11 UK"
    ],
    "description": "School-day ready. A durable outsole and cushioned comfort built to go the distance.",
    "images": [
      "/products/89/89_20250606110937_8209_product_img.webp",
      "/products/89/89_20250606110938_4355_product_img.webp",
      "/products/89/89_20250606110939_8894_product_img.webp",
      "/products/89/89_20250606110939_2935_product_img.webp",
      "/products/89/89_20250606110940_4120_product_img.webp",
      "/products/89/89_20250606110941_5056_product_img.webp",
      "/products/89/89_20250606110941_2543_product_img.webp"
    ],
    "image": "/products/89/89_20250606110937_8209_product_img.webp",
    "hoverImage": "/products/89/89_20250606110938_4355_product_img.webp",
    "isNew": false,
    "bestseller": false
  },
  {
    "id": 87,
    "slug": "Kids-Girls-School-Shoes-725-ANKLE--SKIN-FIT-",
    "name": "Kids Girls School Shoes 725 ANKLE (SKIN FIT)",
    "price": 232,
    "gender": "Kids",
    "type": "Girls School Shoes",
    "colors": [
      "black",
      "white",
      "brown"
    ],
    "sizes": [
      "5UK_ K",
      "6UK_ K",
      "7UK_ K",
      "8UK_ K",
      "9UK_ K",
      "10UK_ K",
      "11UK_ K",
      "12UK_ K",
      "13UK_ K",
      "1 UK",
      "2 UK",
      "3 UK",
      "4 UK",
      "5 UK",
      "6 UK",
      "7 UK",
      "8 UK"
    ],
    "description": "School-day ready. A durable outsole and cushioned comfort built to go the distance.",
    "images": [
      "/products/87/87_20250606105915_7311_product_img.webp",
      "/products/87/87_20250606105915_7434_product_img.webp",
      "/products/87/87_20250606105916_3614_product_img.webp",
      "/products/87/87_20250606105917_4924_product_img.webp",
      "/products/87/87_20250606105917_1633_product_img.webp",
      "/products/87/87_20250606105918_7442_product_img.webp"
    ],
    "image": "/products/87/87_20250606105915_7311_product_img.webp",
    "hoverImage": "/products/87/87_20250606105915_7434_product_img.webp",
    "isNew": false,
    "bestseller": false
  },
  {
    "id": 86,
    "slug": "Kids-Boys-School-Shoes-723-DERBY--SKIN-FIT-",
    "name": "Kids Boys School Shoes 723 DERBY (SKIN FIT)",
    "price": 232,
    "gender": "Kids",
    "type": "Boys School Shoes",
    "colors": [
      "black",
      "white",
      "brown"
    ],
    "sizes": [
      "5UK_ K",
      "6UK_ K",
      "7UK_ K",
      "8UK_ K",
      "9UK_ K",
      "10UK_ K",
      "11UK_ K",
      "12UK_ K",
      "13UK_ K",
      "1 UK",
      "2 UK",
      "3 UK",
      "4 UK",
      "5 UK",
      "6 UK",
      "7 UK",
      "8 UK",
      "9 UK",
      "10 UK",
      "11 UK"
    ],
    "description": "School-day ready. A durable outsole and cushioned comfort built to go the distance.",
    "images": [
      "/products/86/86_20250606105315_2276_product_img.webp"
    ],
    "image": "/products/86/86_20250606105315_2276_product_img.webp",
    "hoverImage": "/products/86/86_20250606105315_2276_product_img.webp",
    "isNew": false,
    "bestseller": false
  },
  {
    "id": 85,
    "slug": "Kids-Boys-School-Shoes-722--DERBY",
    "name": "Kids Boys School Shoes 722  DERBY",
    "price": 214,
    "gender": "Kids",
    "type": "Boys School Shoes",
    "colors": [
      "black",
      "white",
      "brown"
    ],
    "sizes": [
      "5UK_ K",
      "6UK_ K",
      "7UK_ K",
      "8UK_ K",
      "9UK_ K",
      "10UK_ K",
      "11UK_ K",
      "12UK_ K",
      "13UK_ K",
      "1 UK",
      "2 UK",
      "3 UK",
      "4 UK",
      "5 UK",
      "6 UK",
      "7 UK",
      "8 UK",
      "9 UK",
      "10 UK",
      "11 UK"
    ],
    "description": "School-day ready. A durable outsole and cushioned comfort built to go the distance.",
    "images": [
      "/products/85/85_20250606105209_6195_product_img.webp",
      "/products/85/85_20250606105210_2039_product_img.webp",
      "/products/85/85_20250606105211_9325_product_img.webp"
    ],
    "image": "/products/85/85_20250606105209_6195_product_img.webp",
    "hoverImage": "/products/85/85_20250606105210_2039_product_img.webp",
    "isNew": false,
    "bestseller": false
  },
  {
    "id": 84,
    "slug": "Kids-Girls-School-Shoes-721-ANKLE",
    "name": "Kids Girls School Shoes 721 ANKLE",
    "price": 214,
    "gender": "Kids",
    "type": "Girls School Shoes",
    "colors": [
      "black",
      "white",
      "brown"
    ],
    "sizes": [
      "5UK_ K",
      "6UK_ K",
      "7UK_ K",
      "8UK_ K",
      "9UK_ K",
      "10UK_ K",
      "11UK_ K",
      "12UK_ K",
      "13UK_ K",
      "1 UK",
      "2 UK",
      "3 UK",
      "4 UK",
      "5 UK",
      "6 UK",
      "7 UK",
      "8 UK"
    ],
    "description": "School-day ready. A durable outsole and cushioned comfort built to go the distance.",
    "images": [
      "/products/84/84_20250606104504_4296_product_img.webp",
      "/products/84/84_20250606104505_9858_product_img.webp",
      "/products/84/84_20250606104507_2240_product_img.webp"
    ],
    "image": "/products/84/84_20250606104504_4296_product_img.webp",
    "hoverImage": "/products/84/84_20250606104505_9858_product_img.webp",
    "isNew": false,
    "bestseller": false
  },
  {
    "id": 83,
    "slug": "Men-Flip-flops-NU-FASHION-43-PLUS",
    "name": "Men Flip-flops NU FASHION-43 PLUS",
    "price": 188,
    "gender": "Men",
    "type": "Flip-flops",
    "colors": [
      "black",
      "olive",
      "green"
    ],
    "sizes": [
      "6 UK",
      "7 UK",
      "8 UK",
      "9 UK",
      "10 UK"
    ],
    "description": "Lightweight everyday comfort — a cushioned step, breathable fit and durable outsole made for every season.",
    "images": [
      "/products/83/83_20250813111946_6633_product_img.webp",
      "/products/83/83_20250813111946_1651_product_img.webp",
      "/products/83/83_20250813111947_7420_product_img.webp"
    ],
    "image": "/products/83/83_20250813111946_6633_product_img.webp",
    "hoverImage": "/products/83/83_20250813111946_1651_product_img.webp",
    "isNew": false,
    "bestseller": false
  },
  {
    "id": 77,
    "slug": "Men-Flip-flops-T-13",
    "name": "Men Flip-flops T-13",
    "price": 126,
    "gender": "Men",
    "type": "Flip-flops",
    "colors": [
      "brown",
      "blue"
    ],
    "sizes": [
      "6 UK",
      "7 UK",
      "8 UK",
      "9 UK",
      "10 UK"
    ],
    "description": "Lightweight everyday comfort — a cushioned step, breathable fit and durable outsole made for every season.",
    "images": [
      "/products/77/77_20250813120423_4854_product_img.webp"
    ],
    "image": "/products/77/77_20250813120423_4854_product_img.webp",
    "hoverImage": "/products/77/77_20250813120423_4854_product_img.webp",
    "isNew": false,
    "bestseller": false
  },
  {
    "id": 75,
    "slug": "Kids-Flip-flops-NU-FASHION-425",
    "name": "Kids Flip-flops NU FASHION-425",
    "price": 148,
    "gender": "Kids",
    "type": "Flip-flops",
    "colors": [
      "black",
      "blue"
    ],
    "sizes": [
      "9UK_ K",
      "10UK_ K",
      "11UK_ K",
      "12UK_ K",
      "13UK_ K",
      "1 UK"
    ],
    "description": "Lightweight everyday comfort — a cushioned step, breathable fit and durable outsole made for every season.",
    "images": [
      "/products/75/75_20250813111832_5448_product_img.webp"
    ],
    "image": "/products/75/75_20250813111832_5448_product_img.webp",
    "hoverImage": "/products/75/75_20250813111832_5448_product_img.webp",
    "isNew": false,
    "bestseller": false
  },
  {
    "id": 73,
    "slug": "Kids-Flip-flops-NU-FASHION-424",
    "name": "Kids Flip-flops NU FASHION-424",
    "price": 161,
    "gender": "Kids",
    "type": "Flip-flops",
    "colors": [
      "blue",
      "red"
    ],
    "sizes": [
      "9UK_ K",
      "10UK_ K",
      "11UK_ K",
      "12UK_ K",
      "13UK_ K",
      "1 UK"
    ],
    "description": "Lightweight everyday comfort — a cushioned step, breathable fit and durable outsole made for every season.",
    "images": [
      "/products/73/73_20250813112342_4972_product_img.webp",
      "/products/73/73_20250813112343_7050_product_img.webp",
      "/products/73/73_20250813112343_5829_product_img.webp",
      "/products/73/73_20250813112344_9071_product_img.webp",
      "/products/73/73_20250813112345_6024_product_img.webp"
    ],
    "image": "/products/73/73_20250813112342_4972_product_img.webp",
    "hoverImage": "/products/73/73_20250813112343_7050_product_img.webp",
    "isNew": false,
    "bestseller": false
  },
  {
    "id": 68,
    "slug": "Kids-Flip-flops-NU-FASHION-418",
    "name": "Kids Flip-flops NU FASHION-418",
    "price": 88,
    "gender": "Kids",
    "type": "Flip-flops",
    "colors": [
      "black-red",
      "black-blue",
      "black-green"
    ],
    "sizes": [
      "6UK_ K",
      "7UK_ K",
      "8 UK K",
      "9UK_ K",
      "10UK_ K",
      "11UK_ K",
      "12UK_ K",
      "13UK_ K",
      "1 UK"
    ],
    "description": "Lightweight everyday comfort — a cushioned step, breathable fit and durable outsole made for every season.",
    "images": [
      "/products/68/68_20250813113229_7294_product_img.webp"
    ],
    "image": "/products/68/68_20250813113229_7294_product_img.webp",
    "hoverImage": "/products/68/68_20250813113229_7294_product_img.webp",
    "isNew": false,
    "bestseller": false
  },
  {
    "id": 66,
    "slug": "Kids-Flip-flops-NU-FASHION-413",
    "name": "Kids Flip-flops NU FASHION-413",
    "price": 112,
    "gender": "Kids",
    "type": "Flip-flops",
    "colors": [
      "royalblue",
      "red",
      "skyblue"
    ],
    "sizes": [
      "6UK_ K",
      "7UK_ K",
      "8 UK K",
      "9UK_ K",
      "10UK_ K",
      "11UK_ K",
      "12UK_ K",
      "13UK_ K",
      "1 UK"
    ],
    "description": "Lightweight everyday comfort — a cushioned step, breathable fit and durable outsole made for every season.",
    "images": [
      "/products/66/66_20250813113411_3508_product_img.webp"
    ],
    "image": "/products/66/66_20250813113411_3508_product_img.webp",
    "hoverImage": "/products/66/66_20250813113411_3508_product_img.webp",
    "isNew": false,
    "bestseller": false
  },
  {
    "id": 65,
    "slug": "Kids-Flip-flops-NU-FASHION-412",
    "name": "Kids Flip-flops NU FASHION-412",
    "price": 112,
    "gender": "Kids",
    "type": "Flip-flops",
    "colors": [
      "royalblue",
      "red",
      "skyblue"
    ],
    "sizes": [
      "6UK_ K",
      "7UK_ K",
      "8 UK K",
      "9UK_ K",
      "10UK_ K",
      "11UK_ K",
      "12UK_ K",
      "13UK_ K",
      "1 UK"
    ],
    "description": "Lightweight everyday comfort — a cushioned step, breathable fit and durable outsole made for every season.",
    "images": [
      "/products/65/65_20250813113519_3332_product_img.webp"
    ],
    "image": "/products/65/65_20250813113519_3332_product_img.webp",
    "hoverImage": "/products/65/65_20250813113519_3332_product_img.webp",
    "isNew": false,
    "bestseller": false
  },
  {
    "id": 64,
    "slug": "Kids-Flip-flops-NU-FASHION-427",
    "name": "Kids Flip-flops NU FASHION-427",
    "price": 101,
    "gender": "Kids",
    "type": "Flip-flops",
    "colors": [
      "royalblue",
      "red",
      "skyblue"
    ],
    "sizes": [
      "6UK_ K",
      "7UK_ K",
      "8 UK K",
      "9UK_ K",
      "10UK_ K",
      "11UK_ K",
      "12UK_ K",
      "13UK_ K",
      "1 UK",
      "2 UK",
      "3 UK",
      "4 UK",
      "5 UK"
    ],
    "description": "Lightweight everyday comfort — a cushioned step, breathable fit and durable outsole made for every season.",
    "images": [
      "/products/64/64_20250813113637_2306_product_img.webp"
    ],
    "image": "/products/64/64_20250813113637_2306_product_img.webp",
    "hoverImage": "/products/64/64_20250813113637_2306_product_img.webp",
    "isNew": false,
    "bestseller": false
  },
  {
    "id": 62,
    "slug": "Kids-Flip-flops-NU-FASHION-426",
    "name": "Kids Flip-flops NU FASHION-426",
    "price": 101,
    "gender": "Kids",
    "type": "Flip-flops",
    "colors": [
      "royalblue",
      "red",
      "skyblue"
    ],
    "sizes": [
      "6UK_ K",
      "7UK_ K",
      "8 UK K",
      "9UK_ K",
      "10UK_ K",
      "11UK_ K",
      "12UK_ K",
      "13UK_ K",
      "1 UK",
      "2 UK",
      "3 UK",
      "4 UK",
      "5 UK"
    ],
    "description": "Lightweight everyday comfort — a cushioned step, breathable fit and durable outsole made for every season.",
    "images": [
      "/products/62/62_20250813113823_4201_product_img.webp",
      "/products/62/62_20250813113824_1297_product_img.webp",
      "/products/62/62_20250813113824_8148_product_img.webp",
      "/products/62/62_20250813113825_8942_product_img.webp",
      "/products/62/62_20250813113826_7180_product_img.webp",
      "/products/62/62_20250813113827_8836_product_img.webp"
    ],
    "image": "/products/62/62_20250813113823_4201_product_img.webp",
    "hoverImage": "/products/62/62_20250813113824_1297_product_img.webp",
    "isNew": false,
    "bestseller": false
  },
  {
    "id": 60,
    "slug": "Kids-Flip-flops-NU-FASHION-422",
    "name": "Kids Flip-flops NU FASHION-422",
    "price": 101,
    "gender": "Kids",
    "type": "Flip-flops",
    "colors": [
      "royalblue",
      "red",
      "skyblue"
    ],
    "sizes": [
      "6UK_ K",
      "7UK_ K",
      "8 UK K",
      "9UK_ K",
      "10UK_ K",
      "11UK_ K",
      "12UK_ K",
      "13UK_ K",
      "1 UK",
      "2 UK",
      "3 UK",
      "4 UK",
      "5 UK"
    ],
    "description": "Lightweight everyday comfort — a cushioned step, breathable fit and durable outsole made for every season.",
    "images": [
      "/products/60/60_20250813113955_5159_product_img.webp",
      "/products/60/60_20250813113956_1158_product_img.webp"
    ],
    "image": "/products/60/60_20250813113955_5159_product_img.webp",
    "hoverImage": "/products/60/60_20250813113956_1158_product_img.webp",
    "isNew": false,
    "bestseller": false
  },
  {
    "id": 56,
    "slug": "Kids-Flip-flops-NU-FASHION-408",
    "name": "Kids Flip-flops NU FASHION-408",
    "price": 101,
    "gender": "Kids",
    "type": "Flip-flops",
    "colors": [
      "royalblue",
      "red",
      "skyblue"
    ],
    "sizes": [
      "6UK_ K",
      "7UK_ K",
      "8 UK K",
      "9UK_ K",
      "10UK_ K",
      "11UK_ K",
      "12UK_ K",
      "13UK_ K",
      "1 UK",
      "2 UK",
      "3 UK",
      "4 UK",
      "5 UK"
    ],
    "description": "Lightweight everyday comfort — a cushioned step, breathable fit and durable outsole made for every season.",
    "images": [
      "/products/56/56_20250813114202_5489_product_img.webp"
    ],
    "image": "/products/56/56_20250813114202_5489_product_img.webp",
    "hoverImage": "/products/56/56_20250813114202_5489_product_img.webp",
    "isNew": false,
    "bestseller": false
  },
  {
    "id": 53,
    "slug": "Men-Flip-flops-NU-FASHION-94",
    "name": "Men Flip-flops NU FASHION-94",
    "price": 174,
    "gender": "Men",
    "type": "Flip-flops",
    "colors": [
      "black-mehandi",
      "black-blue",
      "black-tan",
      "black-red"
    ],
    "sizes": [
      "6 UK",
      "7 UK",
      "8 UK",
      "9 UK",
      "10 UK"
    ],
    "description": "Lightweight everyday comfort — a cushioned step, breathable fit and durable outsole made for every season.",
    "images": [
      "/products/53/53_20250813114732_9551_product_img.webp"
    ],
    "image": "/products/53/53_20250813114732_9551_product_img.webp",
    "hoverImage": "/products/53/53_20250813114732_9551_product_img.webp",
    "isNew": false,
    "bestseller": false
  },
  {
    "id": 49,
    "slug": "Men-Flip-flops-NU-FASHION-90",
    "name": "Men Flip-flops NU FASHION-90",
    "price": 174,
    "gender": "Men",
    "type": "Flip-flops",
    "colors": [
      "black-mehandi",
      "black-blue",
      "black-tan"
    ],
    "sizes": [
      "6 UK",
      "7 UK",
      "8 UK",
      "9 UK",
      "10 UK"
    ],
    "description": "Lightweight everyday comfort — a cushioned step, breathable fit and durable outsole made for every season.",
    "images": [
      "/products/49/49_20250813114924_7087_product_img.webp",
      "/products/49/49_20250813114925_4703_product_img.webp",
      "/products/49/49_20250813114926_4600_product_img.webp",
      "/products/49/49_20250813114926_8978_product_img.webp",
      "/products/49/49_20250813114927_9394_product_img.webp"
    ],
    "image": "/products/49/49_20250813114924_7087_product_img.webp",
    "hoverImage": "/products/49/49_20250813114925_4703_product_img.webp",
    "isNew": false,
    "bestseller": false
  },
  {
    "id": 48,
    "slug": "Men-Flip-flops-NU-FASHION-85",
    "name": "Men Flip-flops NU FASHION 85",
    "price": 161,
    "gender": "Men",
    "type": "Flip-flops",
    "colors": [
      "black-brown",
      "black-mehandi",
      "black-red",
      "black-blue"
    ],
    "sizes": [
      "6 UK",
      "7 UK",
      "8 UK",
      "9 UK",
      "10 UK"
    ],
    "description": "Lightweight everyday comfort — a cushioned step, breathable fit and durable outsole made for every season.",
    "images": [
      "/products/48/48_20250813115107_9666_product_img.webp",
      "/products/48/48_20250813115108_9713_product_img.webp",
      "/products/48/48_20250813115108_5452_product_img.webp",
      "/products/48/48_20250813115109_6954_product_img.webp"
    ],
    "image": "/products/48/48_20250813115107_9666_product_img.webp",
    "hoverImage": "/products/48/48_20250813115108_9713_product_img.webp",
    "isNew": false,
    "bestseller": false
  },
  {
    "id": 19,
    "slug": "Women-Flip-flops-AMEESHA-GOLD",
    "name": "Women Flip-flops AMEESHA GOLD",
    "price": 119,
    "gender": "Women",
    "type": "Flip-flops",
    "colors": [
      "black-green",
      "black-red",
      "black-pink"
    ],
    "sizes": [
      "3 UK",
      "4 UK",
      "5 UK",
      "6 UK",
      "7 UK",
      "8 UK"
    ],
    "description": "Lightweight everyday comfort — a cushioned step, breathable fit and durable outsole made for every season.",
    "images": [
      "/products/19/19_20250813111314_5838_product_img.webp",
      "/products/19/19_20250813111315_2240_product_img.webp",
      "/products/19/19_20250813111316_6577_product_img.webp",
      "/products/19/19_20250813111317_8590_product_img.webp"
    ],
    "image": "/products/19/19_20250813111314_5838_product_img.webp",
    "hoverImage": "/products/19/19_20250813111315_2240_product_img.webp",
    "isNew": false,
    "bestseller": false
  },
  {
    "id": 17,
    "slug": "Women-Flip-flops-AMEESHA",
    "name": "Women Flip-flops AMEESHA",
    "price": 110,
    "gender": "Women",
    "type": "Flip-flops",
    "colors": [
      "skyblue",
      "pink",
      "black"
    ],
    "sizes": [
      "3 UK",
      "4 UK",
      "5 UK",
      "6 UK",
      "7 UK",
      "8 UK"
    ],
    "description": "Lightweight everyday comfort — a cushioned step, breathable fit and durable outsole made for every season.",
    "images": [
      "/products/17/17_20250813110038_7431_product_img.webp"
    ],
    "image": "/products/17/17_20250813110038_7431_product_img.webp",
    "hoverImage": "/products/17/17_20250813110038_7431_product_img.webp",
    "isNew": false,
    "bestseller": false
  },
  {
    "id": 15,
    "slug": "Women-Flip-flops-HI-HEEL-26",
    "name": "Women Flip-flops HI HEEL-26",
    "price": 119,
    "gender": "Women",
    "type": "Flip-flops",
    "colors": [
      "blue",
      "pink"
    ],
    "sizes": [
      "3 UK",
      "4 UK",
      "5 UK",
      "6 UK",
      "7 UK",
      "8 UK"
    ],
    "description": "Lightweight everyday comfort — a cushioned step, breathable fit and durable outsole made for every season.",
    "images": [
      "/products/15/15_20250620115524_2946_product_img.webp",
      "/products/15/15_20250620115525_3845_product_img.webp",
      "/products/15/15_20250620115526_2016_product_img.webp"
    ],
    "image": "/products/15/15_20250620115524_2946_product_img.webp",
    "hoverImage": "/products/15/15_20250620115525_3845_product_img.webp",
    "isNew": false,
    "bestseller": false
  },
  {
    "id": 14,
    "slug": "Kids-Flip-flops-HI-LITE-03",
    "name": "Kids Flip-flops HI LITE-03",
    "price": 93,
    "gender": "Kids",
    "type": "Flip-flops",
    "colors": [
      "red",
      "green",
      "blue",
      "black",
      "brown"
    ],
    "sizes": [
      "9UK_ K",
      "10UK_ K",
      "11UK_ K",
      "12UK_ K",
      "13UK_ K",
      "1UK_ K"
    ],
    "description": "Lightweight everyday comfort — a cushioned step, breathable fit and durable outsole made for every season.",
    "images": [
      "/products/14/14_20250813115428_4788_product_img.webp",
      "/products/14/14_20250813115429_6892_product_img.webp",
      "/products/14/14_20250813115430_3345_product_img.webp",
      "/products/14/14_20250813115430_8835_product_img.webp"
    ],
    "image": "/products/14/14_20250813115428_4788_product_img.webp",
    "hoverImage": "/products/14/14_20250813115429_6892_product_img.webp",
    "isNew": false,
    "bestseller": false
  },
  {
    "id": 13,
    "slug": "Men-Flip-flops-HI-LITE-03",
    "name": "Men Flip-flops HI LITE-03",
    "price": 138,
    "gender": "Men",
    "type": "Flip-flops",
    "colors": [
      "red",
      "green",
      "blue",
      "black",
      "brown"
    ],
    "sizes": [
      "6 UK",
      "7 UK",
      "8 UK",
      "9 UK",
      "10 UK",
      "11 UK",
      "12 UK"
    ],
    "description": "Lightweight everyday comfort — a cushioned step, breathable fit and durable outsole made for every season.",
    "images": [
      "/products/13/13_20250813115609_3641_product_img.webp",
      "/products/13/13_20250813115610_3767_product_img.webp",
      "/products/13/13_20250813115611_8199_product_img.webp",
      "/products/13/13_20250813115611_3106_product_img.webp"
    ],
    "image": "/products/13/13_20250813115609_3641_product_img.webp",
    "hoverImage": "/products/13/13_20250813115610_3767_product_img.webp",
    "isNew": false,
    "bestseller": false
  },
  {
    "id": 12,
    "slug": "Women-Flip-flops-HI-LITE-03",
    "name": "Women Flip-flops HI LITE-03",
    "price": 129,
    "gender": "Women",
    "type": "Flip-flops",
    "colors": [
      "red",
      "green",
      "blue",
      "black",
      "brown"
    ],
    "sizes": [
      "2 UK",
      "3 UK",
      "4 UK",
      "5 UK"
    ],
    "description": "Lightweight everyday comfort — a cushioned step, breathable fit and durable outsole made for every season.",
    "images": [
      "/products/12/12_20250813115747_3461_product_img.webp",
      "/products/12/12_20250813115748_9895_product_img.webp",
      "/products/12/12_20250813115749_7678_product_img.webp",
      "/products/12/12_20250813115750_3601_product_img.webp"
    ],
    "image": "/products/12/12_20250813115747_3461_product_img.webp",
    "hoverImage": "/products/12/12_20250813115748_9895_product_img.webp",
    "isNew": false,
    "bestseller": false
  },
  {
    "id": 11,
    "slug": "Men-Flip-flops-FITNESS-11",
    "name": "Men Flip-flops FITNESS-11",
    "price": 142,
    "gender": "Men",
    "type": "Flip-flops",
    "colors": [
      "red",
      "black",
      "green",
      "blue",
      "brown"
    ],
    "sizes": [
      "6 UK",
      "7 UK",
      "8 UK",
      "9 UK",
      "10 UK",
      "11 UK",
      "12 UK"
    ],
    "description": "Lightweight everyday comfort — a cushioned step, breathable fit and durable outsole made for every season.",
    "images": [
      "/products/11/11_20250620113328_4056_product_img.webp"
    ],
    "image": "/products/11/11_20250620113328_4056_product_img.webp",
    "hoverImage": "/products/11/11_20250620113328_4056_product_img.webp",
    "isNew": false,
    "bestseller": false
  },
  {
    "id": 10,
    "slug": "Women-Flip-flops-FITNESS-11",
    "name": "Women Flip-flops FITNESS-11",
    "price": 133,
    "gender": "Women",
    "type": "Flip-flops",
    "colors": [
      "red",
      "black",
      "green",
      "blue",
      "brown"
    ],
    "sizes": [
      "3 UK",
      "4 UK",
      "5 UK"
    ],
    "description": "Lightweight everyday comfort — a cushioned step, breathable fit and durable outsole made for every season.",
    "images": [
      "/products/10/10_20250620113406_2551_product_img.webp",
      "/products/10/10_20250624105424_9128_product_img.webp",
      "/products/10/10_20250624105425_2782_product_img.webp"
    ],
    "image": "/products/10/10_20250620113406_2551_product_img.webp",
    "hoverImage": "/products/10/10_20250624105424_9128_product_img.webp",
    "isNew": false,
    "bestseller": false
  },
  {
    "id": 3,
    "slug": "Kids-Flip-flops-CUSHION-16",
    "name": "Kids Flip-flops CUSHION-16",
    "price": 94,
    "gender": "Kids",
    "type": "Flip-flops",
    "colors": [
      "grey-black"
    ],
    "sizes": [
      "9UK_ K",
      "10UK_ K",
      "11UK_ K",
      "12UK_ K",
      "13UK_ K",
      "1UK_ K"
    ],
    "description": "Lightweight everyday comfort — a cushioned step, breathable fit and durable outsole made for every season.",
    "images": [
      "/products/3/3_20250813122119_5496_product_img.webp",
      "/products/3/3_20250813122120_3363_product_img.webp"
    ],
    "image": "/products/3/3_20250813122119_5496_product_img.webp",
    "hoverImage": "/products/3/3_20250813122120_3363_product_img.webp",
    "isNew": false,
    "bestseller": false
  },
  {
    "id": 2,
    "slug": "Men-Flip-flops-CUSHION-16",
    "name": "Men Flip-flops CUSHION-16",
    "price": 126,
    "gender": "Men",
    "type": "Flip-flops",
    "colors": [
      "grey-black"
    ],
    "sizes": [
      "6 UK",
      "7 UK",
      "8 UK",
      "9 UK",
      "10 UK",
      "11 UK",
      "12_UK"
    ],
    "description": "Lightweight everyday comfort — a cushioned step, breathable fit and durable outsole made for every season.",
    "images": [
      "/products/2/2_20250813122208_2665_product_img.webp",
      "/products/2/2_20250813122209_1944_product_img.webp",
      "/products/2/2_20250813122210_7453_product_img.webp",
      "/products/2/2_20250813122210_6615_product_img.webp",
      "/products/2/2_20250813122211_8117_product_img.webp"
    ],
    "image": "/products/2/2_20250813122208_2665_product_img.webp",
    "hoverImage": "/products/2/2_20250813122209_1944_product_img.webp",
    "isNew": false,
    "bestseller": false
  },
  {
    "id": 1,
    "slug": "Women-Flip-flops-CUSHION-16",
    "name": "Women Flip-flops CUSHION-16",
    "price": 117,
    "gender": "Women",
    "type": "Flip-flops",
    "colors": [
      "grey-black"
    ],
    "sizes": [
      "2 UK",
      "3 UK",
      "4 UK",
      "5 UK"
    ],
    "description": "Lightweight everyday comfort — a cushioned step, breathable fit and durable outsole made for every season.",
    "images": [
      "/products/1/1_20250813122225_9934_product_img.webp",
      "/products/1/1_20250813122226_2608_product_img.webp",
      "/products/1/1_20250813122227_8172_product_img.webp",
      "/products/1/1_20250813122227_8032_product_img.webp",
      "/products/1/1_20250813122228_7065_product_img.webp"
    ],
    "image": "/products/1/1_20250813122225_9934_product_img.webp",
    "hoverImage": "/products/1/1_20250813122226_2608_product_img.webp",
    "isNew": false,
    "bestseller": false
  }
];

export const productCategories = [
  {
    gender: "Men" as const,
    types: ["Flip-flops", "Shoes", "Sliders"],
  },
  {
    gender: "Women" as const,
    types: ["Flip-flops", "Shoes", "Sliders"],
  },
  {
    gender: "Kids" as const,
    types: ["Boys School Shoes", "Crocs", "Flip-flops", "Girls School Shoes", "Shoes", "Sliders"],
  },
];
