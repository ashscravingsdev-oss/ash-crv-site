import { Navigation } from "@/components/nav";
import { Footer } from "@/components/footer";
import Christmas from "@/components/christmas/christmas";
import SEO from "@/components/seo";
import WithSitePhotos from "@/components/with-site-photos";

// Refreshed from the order server once an hour (so its database can rest), and
// right away when Ash changes a photo or the menu in the admin (see app/api/refresh)
export const revalidate = 3600

export default function ChristmasPage() {
  return (
    <WithSitePhotos>
    <div className="min-h-screen">
      <SEO
        title="Christmas Mini Cakes - Ash's Cravings | Eastvale, CA"
        description="4-inch Christmas mini cakes, each in its own gift box and every design different. $45 each or 2 for $85. Pickup Dec 19 or Dec 23 in Eastvale, CA."
        keywords={["christmas mini cakes", "christmas cake", "holiday gift", "mini cake gift box", "Eastvale bakery"]}
        url="/christmas"
        type="website"
        publishedTime="2026-11-12T00:00:00.000Z"
        modifiedTime={new Date().toISOString()}
      />
      <Navigation />
      <Christmas />
      <Footer />
    </div>
    </WithSitePhotos>
  );
}
