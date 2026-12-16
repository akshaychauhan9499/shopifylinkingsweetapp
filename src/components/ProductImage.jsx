// Shows the Shopify product image, or a friendly emoji tile when there is none
// (demo data, or a product you have not added photos to yet).
export default function ProductImage({ image, emoji, color, title, size = 'md' }) {
  if (image?.url) {
    return (
      <div className={`pimg pimg-${size}`}>
        <img src={image.url} alt={image.alt || title} loading="lazy" />
      </div>
    );
  }
  return (
    <div className={`pimg pimg-${size} pimg-fallback`} style={{ '--tile': color || '#fde2e4' }} role="img" aria-label={title}>
      <span>{emoji || '🍬'}</span>
    </div>
  );
}
