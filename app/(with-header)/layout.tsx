import Header from "../components/Header";
import SideBarLayout from "../components/SideBarLayout";

export default function HeaderLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div>
      <Header />
      <SideBarLayout>{children}</SideBarLayout>
    </div>
  );
}
