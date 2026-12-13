import { useParams } from "react-router-dom";
import Footer from "@/components/Footer";
import SeoMeta from "@/components/SeoMeta";
import MarketplaceNavbar from "@/components/marketplace/navbar/MarketplaceNavbar";
import PortfolioCard from "@/components/profile/public/PortfolioCard";
import ProfileHeader from "@/components/profile/public/ProfileHeader";
import ProfileSection from "@/components/profile/public/ProfileSection";
import ProfileStats from "@/components/profile/public/ProfileStats";
import { ProfileLoadError, ProfileNotFound, ProfileSkeleton } from "@/components/profile/public/ProfileStatus";
import ReviewsSection from "@/components/profile/public/ReviewsSection";
import { usePublicProfile } from "@/hooks/usePublicProfile";
import { PROFILE_LISTINGS_SENT, describeProfileTitle, isFarmer, pickListingsForSale } from "@/lib/publicProfile";

const PublicProfile = () => {
  const { userId } = useParams();
  const page = usePublicProfile(userId);

  const content = () => {
    if (page.status === "loading") return <ProfileSkeleton />;
    if (page.status === "notFound") return <ProfileNotFound />;
    if (page.status === "failed") return <ProfileLoadError onRetry={page.retry} />;

    const { profile } = page;
    const sells = isFarmer(profile);
    const forSale = pickListingsForSale(page.portfolio);
    const cutOff = page.portfolio.length >= PROFILE_LISTINGS_SENT;

    return (
      <div className="space-y-6">
        <SeoMeta title={describeProfileTitle(profile)} canonicalPath={`/profile/${userId}`} />
        <ProfileHeader profile={profile} />
        <ProfileStats stats={page.stats} forSaleCount={forSale.length} showSales={sells} />
        {sells && (
          <ProfileSection
            id="profile-listings"
            title="Listings for sale"
            note={cutOff && forSale.length > 0 ? "From their newest listings" : ""}
            isEmpty={forSale.length === 0}
            emptyMessage="Nothing for sale right now."
          >
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {forSale.map((item) => (
                <PortfolioCard key={item.id} item={item} />
              ))}
            </div>
          </ProfileSection>
        )}
        <ReviewsSection
          reviews={page.reviews}
          hasMore={page.hasMoreReviews}
          loadingMore={page.loadingMore}
          moreError={page.moreError}
          onLoadMore={page.loadMoreReviews}
        />
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-[#f5f6f1] text-foreground">
      <MarketplaceNavbar />
      <main className="mx-auto w-full max-w-6xl px-4 pb-12 pt-6 sm:px-6 lg:px-8">{content()}</main>
      <Footer />
    </div>
  );
};

export default PublicProfile;
