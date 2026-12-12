import { useParams } from "react-router-dom";
import Footer from "@/components/Footer";
import MarketplaceNavbar from "@/components/marketplace/navbar/MarketplaceNavbar";
import PortfolioCard from "@/components/profile/public/PortfolioCard";
import ProfileHeader from "@/components/profile/public/ProfileHeader";
import ProfileMessage from "@/components/profile/public/ProfileMessage";
import ProfileSection from "@/components/profile/public/ProfileSection";
import ProfileStats from "@/components/profile/public/ProfileStats";
import ReviewCard from "@/components/profile/public/ReviewCard";
import { usePublicProfile } from "@/hooks/usePublicProfile";

const PublicProfile = () => {
  const { userId } = useParams();
  const { loading, error, profile, stats, portfolio, reviews } = usePublicProfile(userId);

  const content = () => {
    if (loading) return <ProfileMessage>Loading profile...</ProfileMessage>;
    if (error) return <ProfileMessage tone="error">{error}</ProfileMessage>;
    if (!profile) return <ProfileMessage>Profile not found.</ProfileMessage>;
    return (
      <div className="space-y-6">
        <ProfileHeader profile={profile} />
        <ProfileStats stats={stats} />
        <ProfileSection title="Product Portfolio" isEmpty={portfolio.length === 0} emptyMessage="No listings yet.">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {portfolio.map((item) => (
              <PortfolioCard key={item.id} item={item} />
            ))}
          </div>
        </ProfileSection>
        <ProfileSection title="Recent Reviews" isEmpty={reviews.length === 0} emptyMessage="No reviews yet.">
          <div className="space-y-4">
            {reviews.map((review) => (
              <ReviewCard key={review.id} review={review} />
            ))}
          </div>
        </ProfileSection>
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
