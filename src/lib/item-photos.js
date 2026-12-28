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

export const withPhoto = (product) => {
    const photos = !product?.image_url && PHOTOS[product?.slug]
    if (!photos) return product
    const extra = product.gallery_images?.length ? product.gallery_images : photos.slice(1)
    return { ...product, image_url: photos[0], gallery_images: extra }
}
