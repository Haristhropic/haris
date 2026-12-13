import SmoothScroll from "@/components/site/SmoothScroll";
import Header from "@/components/site/Header";
import Footer from "@/components/site/Footer";
import FlightClone from "@/components/site/FlightClone";
import PageLoader from "@/components/site/PageLoader";
import {getSite} from "@/lib/server/content";

export const revalidate = 60;

export default async function SiteLayout({children}) {
  const site = await getSite();
  return (
    <>
      <SmoothScroll>
        <Header menuMeta={site.identity.menuMeta} />
        <main>{children}</main>
        <Footer site={site} />
      </SmoothScroll>
      <PageLoader />
      <FlightClone />
    </>
  );
}
