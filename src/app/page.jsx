import { Navigation } from "@/components/nav";
import AnnouncementBar from "@/components/home/announcement-bar";
import HeroSection from "@/components/home/hero";
import Cravings from "@/components/home/cravings";
import FeaturedProducts from "@/components/home/featured-products";
import AccountNote from "@/components/home/account-note";
import CakesFeature from "@/components/home/cakes-feature";
import OurStory from "@/components/home/our-story";
import Newsletter from "@/components/home/newsletter";
import InstagramStrip from "@/components/home/instagram-strip";
import Reviews from "@/components/home/reviews";
import { Footer } from "@/components/footer";
import SEO from "@/components/seo";
import BusinessSchema from "@/components/business-schema";
import WithSitePhotos from "@/components/with-site-photos";
import { getWeekMeals } from "@/lib/week-meals-server";
import { getBoards } from "@/lib/boards-server";
import { nyeOpen } from "@/lib/nye-boards";


// Refreshed from the order server once an hour (so its database can rest), and
// right away when Ash changes a photo or the menu in the admin (see app/api/refresh)
export const revalidate = 3600

export default async function HomePage() {
  const [meals, sizes] = await Promise.all([getWeekMeals(), getBoards()])
  // Only hide the boards when I know none are on (null means the server couldn't say)
  const promo = { boards: sizes === null || sizes.length > 0, nye: nyeOpen() }
  return (
    <WithSitePhotos>
    <div className="min-h-screen">
      <SEO
        title="Ash's Cravings | Meal Prep, Custom Cakes & Desserts"
        description="Made-from-scratch meal prep, custom cakes, dessert cups and food for your events in Eastvale, CA. Made fresh, with love."
        keywords={["meal prep", "custom cakes", "desserts", "event food", "Eastvale"]}
      />
      <BusinessSchema />
      <AnnouncementBar {...promo} />
      <Navigation />
      <HeroSection meals={meals} {...promo} />
      <Cravings />
      <FeaturedProducts />
      <AccountNote />
      <Reviews />
      <CakesFeature />
      <OurStory />
      <InstagramStrip />
      <Newsletter />
      <Footer flush />
    </div>
    </WithSitePhotos>
  );
}
