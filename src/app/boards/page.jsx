import { Navigation } from "@/components/nav";
import { Footer } from "@/components/footer";
import Boards from "@/components/boards/boards";
import SEO from "@/components/seo";
import WithSitePhotos from "@/components/with-site-photos";
import { getBoards } from "@/lib/boards-server";
import { nyeOpen } from "@/lib/nye-boards";

// Refreshed from the order server once an hour (so its database can rest), and
// right away when Ash changes a photo or the menu in the admin (see app/api/refresh)
export const revalidate = 3600

export default async function BoardsPage() {
  const sizes = await getBoards()
  return (
    <WithSitePhotos>
    <div className="min-h-screen">
      <SEO
        title="Charcuterie Boards - Ash's Cravings | Eastvale, CA"
        description="Charcuterie boards built by hand with cheeses, cured meats, fruit, veggies and crackers. Three sizes, order online for delivery or pickup in Eastvale, CA."
        keywords={["charcuterie board Eastvale", "charcuterie delivery", "New Year's Eve charcuterie board", "cheese board", "party food Eastvale"]}
        image="/gallery/charcuterie/board-01-wide.jpg"
        url="/boards"
        type="website"
        publishedTime="2026-12-27T00:00:00.000Z"
        modifiedTime={new Date().toISOString()}
      />
      <Navigation />
      <Boards sizes={sizes} nye={nyeOpen()} />
      <Footer />
    </div>
    </WithSitePhotos>
  );
}
