import { useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import MarketplaceNavbar from "@/components/marketplace/navbar/MarketplaceNavbar";
import Footer from "@/components/Footer";
import SeoMeta from "@/components/SeoMeta";
import MarketplaceDetailsSkeleton from "@/components/ui/MarketplaceDetailsSkeleton";
import { ProductGallery } from "@/components/marketplace/ProductGallery";
import { MakeOfferModal } from "@/components/proposals/MakeOfferModal";
import ListingBreadcrumb from "@/components/marketplace/details/ListingBreadcrumb";
import ListingHeading from "@/components/marketplace/details/ListingHeading";
import ListingPriceBox from "@/components/marketplace/details/ListingPriceBox";
import QuantityPicker from "@/components/marketplace/details/QuantityPicker";
import PurchaseActions from "@/components/marketplace/details/PurchaseActions";
import ListingMessage from "@/components/marketplace/details/ListingMessage";
import OwnListingNotice from "@/components/marketplace/details/OwnListingNotice";
import SellerCard from "@/components/marketplace/details/SellerCard";
import SpecificationsCard from "@/components/marketplace/details/SpecificationsCard";
import DetailsCard from "@/components/marketplace/details/DetailsCard";
import SimilarProducts from "@/components/marketplace/details/SimilarProducts";
import ListingUnavailable from "@/components/marketplace/details/ListingUnavailable";
import { useAuth } from "@/context/useAuth";
import { useListingDetails } from "@/hooks/useListingDetails";
import { useListingPurchase } from "@/hooks/useListingPurchase";
import { hasRole } from "@/lib/userProfile";
import {
  getListingDescription,
  isInStock,
  isListingPublished,
  getListingPrice,
  getListingSpecifications,
  getListingTitle,
  toProductJsonLd,
} from "@/lib/listingDetails";

const siteOrigin = () =>
  typeof window !== "undefined" && window.location?.origin ? window.location.origin : "";

const MarketplaceDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { listing, similarProducts, loading, similarLoading, error } = useListingDetails(id);
  const purchase = useListingPurchase({ id, listing, user, navigate });
  const [offerModalOpen, setOfferModalOpen] = useState(false);

  const specifications = useMemo(() => getListingSpecifications(listing), [listing]);
  const productJsonLd = useMemo(
    () => toProductJsonLd({ listing, id, origin: siteOrigin() }),
    [listing, id],
  );

  const isOwner = Boolean(user?.id) && listing?.seller?.id === user.id;
  const isPublished = isListingPublished(listing);
  // Only farmers use the barter page; guests are asked to sign in first.
  const canProposeBarter = !user || hasRole(user, "FARMER");

  const requireSignIn = (action) => () => (user ? action() : navigate("/login"));
  const proposeBarter = requireSignIn(() =>
    navigate("/farmer/proposals", { state: { barterTargetListing: listing } }),
  );
  const makeOffer = requireSignIn(() => setOfferModalOpen(true));

  return (
    <div className="flex min-h-screen flex-col bg-[#f5f6f1]">
      <SeoMeta
        title={`${getListingTitle(listing)} | FarmBridge Ghana`}
        description={getListingDescription(listing)}
        canonicalPath={id ? `/marketplace/${id}` : "/"}
        jsonLd={productJsonLd}
      />
      <MarketplaceNavbar />
      <main className="flex-1 px-4 pb-12 pt-6 sm:px-6 lg:px-8">
        {loading ? (
          <MarketplaceDetailsSkeleton />
        ) : error || !listing ? (
          <ListingUnavailable error={error} />
        ) : !isPublished && !isOwner ? (
          <ListingUnavailable message="This listing isn't available right now." />
        ) : (
          <div className="max-w-6xl mx-auto">
            <ListingBreadcrumb listing={listing} />

            <div className="grid gap-6 rounded-3xl border border-border/60 bg-white p-4 shadow-sm sm:p-6 md:grid-cols-[1.2fr_1fr]">
              <ProductGallery listing={listing} />

              <div className="space-y-6">
                <ListingHeading listing={listing} />
                <ListingPriceBox listing={listing} />
                {isOwner ? (
                  <OwnListingNotice isPublished={isPublished} />
                ) : (
                  <>
                    {isInStock(listing) && (
                      <QuantityPicker
                        quantity={purchase.quantity}
                        limits={purchase.limits}
                        unit={listing.unit}
                        onChange={purchase.setQuantity}
                        onIncrease={purchase.increase}
                        onDecrease={purchase.decrease}
                      />
                    )}
                    <PurchaseActions
                      inStock={isInStock(listing)}
                      isAddingToCart={purchase.isAddingToCart}
                      onAddToCart={purchase.addToCart}
                      canProposeBarter={canProposeBarter}
                      onProposeBarter={proposeBarter}
                      canMakeOffer={Boolean(listing.negotiable)}
                      onMakeOffer={makeOffer}
                    />
                    <ListingMessage message={purchase.message} />
                  </>
                )}
              </div>
            </div>

            <SellerCard
              listing={listing}
              isContacting={purchase.isContacting}
              onContact={purchase.contactSeller}
              isOwner={isOwner}
            />

            <SpecificationsCard specifications={specifications} />

            <DetailsCard title="Description">
              <p className="text-sm leading-relaxed text-foreground">
                {listing?.description || "No description provided by seller."}
              </p>
            </DetailsCard>

            <SimilarProducts products={similarProducts} loading={similarLoading} />
          </div>
        )}
      </main>
      <Footer />

      <MakeOfferModal
        isOpen={offerModalOpen}
        onClose={() => setOfferModalOpen(false)}
        listingId={id}
        listingPrice={getListingPrice(listing)}
        unit={listing?.unit}
      />
    </div>
  );
};

export default MarketplaceDetails;
