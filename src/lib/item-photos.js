// Photos kept with the site for items that don't have one in the admin yet.
// A photo set in the admin always wins, so uploading one there replaces these.
const PHOTOS = {
    "miso-salmon": ["/menu/honey-miso-salmon.jpg"],
    "banana-bread-protein-balls": [
        "/menu/banana-bread-protein-balls.jpg",
        "/menu/banana-bread-protein-balls-2.jpg",
        "/menu/protein-balls-together.jpg",
    ],
    "carrot-cake-balls": ["/menu/carrot-cake-balls.jpg", "/menu/protein-balls-together.jpg"],
}

// The beef bowl's admin photo shows a counter full of bowls. This is one bowl from
// that same photo, cut out on white. A new photo in the admin replaces it.
const CLOUD = "https://res.cloudinary.com/dz6pxzulg/image/upload/"
const BEEF = "v1794961525/Beef_bowls_cssrjx.jpg"
const CUTOUTS = {
    [CLOUD + BEEF]: `${CLOUD}c_crop,w_600,h_600,x_461,y_852/a_-45/c_crop,w_552,h_516,g_center/c_scale,w_900,h_900/r_max/a_45/e_improve/e_brightness:8/e_shadow:35,x_0,y_18/c_crop,w_1040,h_1040,g_center/b_white/f_jpg,q_90/${BEEF}`,
}

export const withPhoto = (product) => {
    if (CUTOUTS[product?.image_url]) return { ...product, image_url: CUTOUTS[product.image_url] }
    const photos = !product?.image_url && PHOTOS[product?.slug]
    if (!photos) return product
    const extra = product.gallery_images?.length ? product.gallery_images : photos.slice(1)
    return { ...product, image_url: photos[0], gallery_images: extra }
}
