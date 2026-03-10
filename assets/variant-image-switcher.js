if (!customElements.get("variant-image-switcher")) {
  customElements.define(
    "variant-image-switcher",
    class VariantImageSwitcher extends HTMLElement {
      constructor() {
        super();
        this.init();
      }

      init() {
        const variantRadios =
          this.closest("section")?.querySelector("variant-radios") ||
          this.closest("section")?.querySelector("variant-selects");

        if (!variantRadios) return;

        // Listen to variant changes
        variantRadios.addEventListener("change", () =>
          this.handleVariantChange(variantRadios),
        );

        // Initialize swatches
        this.initializeSwatches(variantRadios);
      }

      handleVariantChange(variantRadios) {
        // Get the current variant from the variant picker
        if (
          typeof variantRadios.currentVariant !== "undefined" &&
          variantRadios.currentVariant
        ) {
          this.updateSwatchImages(variantRadios);
        }
      }

      initializeSwatches(variantRadios) {
        const swatches = this.querySelectorAll(".swatch-variant-option");
        swatches.forEach((swatch) => {
          swatch.addEventListener("click", (e) => {
            const variantId = swatch
              .querySelector("label")
              .getAttribute("data-variant-id");
            if (variantId) {
              const variant = this.findVariantById(variantId, variantRadios);
              if (variant && variant.featured_media) {
                this.preloadImage(variant.featured_media.src);
              }
            }
          });
        });
      }

      updateSwatchImages(variantRadios) {
        const swatches = this.querySelectorAll(".swatch-variant-image");
        swatches.forEach((swatch) => {
          const variantId = swatch.getAttribute("data-variant-id");
          if (variantId) {
            const variant = this.findVariantById(variantId, variantRadios);
            if (variant) {
              const imageUrl = variant.featured_image
                ? variant.featured_image.src
                : variant.image?.src;

              if (imageUrl) {
                const imgUrl = this.getProductImageUrl(imageUrl, "460x");
                swatch.style.backgroundImage = `url('${imgUrl}')`;
                swatch.style.backgroundSize = "cover";
                swatch.style.backgroundPosition = "center";
              }
            }
          }
        });
      }

      findVariantById(variantId, variantRadios) {
        const variantData = variantRadios.getVariantData?.();
        return variantData?.find((v) => v.id == variantId);
      }

      getProductImageUrl(src, size = "460x") {
        if (!src) return "";

        // Handle Shopify image URLs
        if (src.includes("cdn.shopify.com")) {
          return src.replace(/(_\d+x\d+\.|\.[^.]+$)/, `_${size}$1`);
        }

        // For other image URLs, append the size parameter
        return src.includes("?")
          ? `${src}&width=${size.split("x")[0]}`
          : `${src}?width=${size.split("x")[0]}`;
      }

      preloadImage(src) {
        if (!src) return;

        const img = new Image();
        const imgUrl = this.getProductImageUrl(src, "460x");
        img.src = imgUrl;
      }
    },
  );
}

// Enhanced variant image handling
document.addEventListener("DOMContentLoaded", () => {
  const variantRadios = document.querySelectorAll(
    "variant-radios, variant-selects",
  );

  variantRadios.forEach((variantPicker) => {
    // Override updateMedia to enhance image switching
    const originalUpdateMedia = variantPicker.updateMedia?.bind(variantPicker);

    if (originalUpdateMedia) {
      variantPicker.updateMedia = function () {
        if (!this.currentVariant) return;

        // Preload the featured image
        if (this.currentVariant.featured_image) {
          const img = new Image();
          img.src = this.currentVariant.featured_image.src;
        }

        // Call original updateMedia
        originalUpdateMedia();

        // Update swatch highlights
        this.updateSwatchSelection();
      };
    }

    // Add method to update swatch selection styling
    if (!variantPicker.updateSwatchSelection) {
      variantPicker.updateSwatchSelection = function () {
        const swatches = this.closest("section")?.querySelectorAll(
          ".swatch-element label",
        );
        if (!swatches) return;

        swatches.forEach((swatch) => {
          const variantId = swatch.getAttribute("data-variant-id");

          if (
            variantId &&
            this.currentVariant &&
            variantId == this.currentVariant.id
          ) {
            swatch.classList.add("active-swatch");
            swatch.style.outline = "2px solid var(--color-base-accent-1)";
            swatch.style.outlineOffset = "2px";
          } else {
            swatch.classList.remove("active-swatch");
            swatch.style.outline = "none";
          }
        });
      };
    }
  });
});
