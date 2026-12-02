"use client";

// @ts-ignore
import { Menu, X } from "lucide-react";
import { Button } from "./ui/button";
import { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import logo from "../assets/new_logo.png";

const Navbar = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  const solutionsPaths = [
    "/solutions",
    "/Solutions",
    "/ERPDetail",
    "/CharityPlatform",
    "/RetailAuto",
    "/DigitalMarketingDetail",
    "/projects/diligent-trade",
    "/projects/skillbridge",
    "/projects/eyoha-digitals",
  ];

  const industriesSubmenu = [
    { name: "Manufacturing", path: "/industries/manufacturing" },
    { name: "Import, Export & Distribution", path: "/industries/import-export-distribution" },
    { name: "Retail & Multi-Branch", path: "/industries/retail-multi-branch" },
    { name: "Healthcare", path: "/industries/healthcare" },
    { name: "Construction & Engineering", path: "/industries/construction-engineering" },
    { name: "Service Businesses & Accounting Firms", path: "/industries/services" },
    { name: "Restaurants & Cafés", path: "/industries/restaurants" },
    { name: "Schools, Colleges & Universities", path: "/industries/education" },
    { name: "Hospitality & Hotels", path: "/industries/hospitality" },
    { name: "Agriculture & Farming", path: "/industries/agriculture" },
    { name: "Logistics & Transportation", path: "/industries/logistics" },
    { name: "Real Estate & Property Management", path: "/industries/real-estate" },
    { name: "Automotive & Spare Parts", path: "/industries/automotive" },
    { name: "Food & Beverage Processing", path: "/industries/food-beverage" },
    { name: "Non-profit & NGOs", path: "/industries/nonprofit" },
  ];

  const navLinks = [
    { name: "Home", path: "/" },
    { name: "Services", path: "/services" },
    { name: "About", path: "/about" },
    { name: "Projects", path: "/solutions" },
    { name: "Industries", path: "/industries", hasSubmenu: true },
    { name: "Blog", path: "/blog" },
    { name: "Contact", path: "/contact" },
  ];

  const isActiveLink = (linkPath: string) => {
    if (linkPath === "/solutions") {
      return solutionsPaths.includes(pathname);
    }
    if (linkPath === "/industries") {
      return pathname === "/industries" || pathname.startsWith("/industries/");
    }
    return pathname === linkPath;
  };

  const isSubmenuActive = (subPath: string) => pathname === subPath;

  return (
    <nav className="fixed top-0 z-50 w-full border-b border-gray-200/80 bg-white/95 backdrop-blur-md">
      <div className="site-wide flex h-20 items-center justify-between">
        <Link to="/" className="flex-shrink-0">
          <img
            src={logo}
            alt="BelTech Solutions"
            className="h-14 w-auto object-contain"
          />
        </Link>

        <div className="hidden items-center gap-8 md:flex lg:gap-10">
          {navLinks.map((link) => {
            if (link.hasSubmenu) {
              return (
                <div
                  key={link.name}
                  className="relative group"
                >
                  <Link
                    to={link.path}
                    className={`relative py-1 text-[15px] font-medium transition-colors duration-200 after:absolute after:bottom-0 after:left-0 after:h-[2px] after:w-full after:origin-left after:bg-[#0078B7] after:transition-transform after:duration-200 ${
                      isActiveLink(link.path)
                        ? "text-[#0078B7] after:scale-x-100"
                        : "text-gray-700 after:scale-x-0 hover:text-[#0078B7] hover:after:scale-x-100"
                    }`}
                  >
                    {link.name}
                  </Link>
                  <div className="absolute top-full left-0 mt-[-2px] w-60 rounded-xl border border-gray-100 bg-white shadow-lg py-1 z-30 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-opacity duration-200">
                    {industriesSubmenu.map((item, index) => (
                      <Link
                        key={item.name}
                        to={item.path}
                        className={`block px-3 py-1.5 text-xs ${index < industriesSubmenu.length - 1 ? "mb-1" : ""} transition-colors duration-200 ${
                          isSubmenuActive(item.path)
                            ? "bg-[#0078B7]/10 text-[#0078B7] font-medium"
                            : "text-gray-600 hover:bg-gray-50 hover:text-[#0078B7]"
                        }`}
                      >
                        {item.name}
                      </Link>
                    ))}
                  </div>
                </div>
              );
            }
            return (
              <Link
                key={link.name}
                to={link.path}
                className={`relative py-1 text-[15px] font-medium transition-colors duration-200 after:absolute after:bottom-0 after:left-0 after:h-[2px] after:w-full after:origin-left after:bg-[#0078B7] after:transition-transform after:duration-200 ${
                  isActiveLink(link.path)
                    ? "text-[#0078B7] after:scale-x-100"
                    : "text-gray-700 after:scale-x-0 hover:text-[#0078B7] hover:after:scale-x-100"
                }`}
              >
                {link.name}
              </Link>
            );
          })}

          <Button
            data-analytics-cta="nav_get_demo"
            className="ml-2 rounded-full bg-[#0078B7] px-5 py-2 text-sm font-semibold text-white shadow-sm hover:bg-[#005C8A]"
            onClick={() =>
              window.open("https://beltech-erp.blsglob.com/", "_blank")
            }
          >
            Get Demo
          </Button>
        </div>

        {/* Mobile hamburger */}
        <div className="md:hidden">
          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="text-gray-700 hover:text-[#0078B7] transition-colors duration-200 p-2 rounded-md hover:bg-gray-100"
            aria-label="Toggle menu"
          >
            {isMenuOpen ? <X size={26} /> : <Menu size={26} />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {isMenuOpen && (
        <div className="border-t border-gray-100 bg-white shadow-lg md:hidden">
          <div className="space-y-2 px-6 py-5">
            {navLinks.flatMap((link) => {
              if (link.hasSubmenu) {
                return [
                  <Link
                    key={link.name}
                    to={link.path}
                    className={`block border-l-2 px-4 py-2.5 text-[15px] font-medium transition-colors duration-200 ${
                      isActiveLink(link.path)
                        ? "border-[#0078B7] text-[#0078B7]"
                        : "border-transparent text-gray-700 hover:border-[#0078B7] hover:text-[#0078B7]"
                    }`}
                    onClick={() => setIsMenuOpen(false)}
                  >
                    {link.name}
                  </Link>,
                  ...industriesSubmenu.map((item, index) => (
                    <Link
                      key={item.name}
                      to={item.path}
                      className={`block pl-10 pr-4 py-1.5 text-xs ${index < industriesSubmenu.length - 1 ? "mb-1" : ""} transition-colors duration-200 ${
                        isSubmenuActive(item.path)
                          ? "bg-[#0078B7]/10 text-[#0078B7] font-medium"
                          : "text-gray-600 hover:bg-gray-50 hover:text-[#0078B7]"
                      }`}
                      onClick={() => setIsMenuOpen(false)}
                    >
                      {item.name}
                    </Link>
                  )),
                ];
              }
              return (
                <Link
                  key={link.name}
                  to={link.path}
                  className={`block border-l-2 px-4 py-2.5 text-[15px] font-medium transition-colors duration-200 ${
                    isActiveLink(link.path)
                      ? "border-[#0078B7] text-[#0078B7]"
                      : "border-transparent text-gray-700 hover:border-[#0078B7] hover:text-[#0078B7]"
                  }`}
                  onClick={() => setIsMenuOpen(false)}
                >
                  {link.name}
                </Link>
              );
            })}

            <Button
              data-analytics-cta="nav_get_demo_mobile"
              className="w-full mt-3 text-white rounded-full bg-gradient-to-r from-[#0078B7] to-[#27A2D8] shadow-md shadow-[#0078B7]/30"
              onClick={() => {
                setIsMenuOpen(false);
                window.open("https://beltech-erp.blsglob.com/", "_blank");
              }}
            >
              Get Demo
            </Button>
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;