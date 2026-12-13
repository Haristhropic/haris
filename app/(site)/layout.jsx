import SmoothScroll from "@/components/SmoothScroll";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import PageLoader from "@/components/PageLoader";
import FlightClone from "@/components/FlightClone";
import {getSite} from "@/lib/content";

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
