
import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Menu, X, Globe } from "lucide-react";

export const Navbar = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [language, setLanguage] = useState("EN");

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 50) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  const toggleLanguage = () => {
    setLanguage(language === "EN" ? "AR" : "EN");
  };

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled
          ? "bg-white text-gray-800 shadow-md py-3"
          : "bg-transparent text-white py-5"
      }`}
    >
      <div className="container mx-auto px-6">
        <div className="flex items-center justify-between">
          <Link to="/" className="text-2xl font-bold">
            HabibiStay
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-8">
            <Link
              to="/"
              className={`${
                isScrolled ? "text-gray-700" : "text-white"
              } hover:text-[#2957c3] transition-colors`}
            >
              Home
            </Link>
            <Link
              to="/how-it-works"
              className={`${
                isScrolled ? "text-gray-700" : "text-white"
              } hover:text-[#2957c3] transition-colors`}
            >
              How It Works
            </Link>
            <Link
              to="/about-us"
              className={`${
                isScrolled ? "text-gray-700" : "text-white"
              } hover:text-[#2957c3] transition-colors`}
            >
              About Us
            </Link>
            <Link
              to="/blog"
              className={`${
                isScrolled ? "text-gray-700" : "text-white"
              } hover:text-[#2957c3] transition-colors`}
            >
              Blog & Insights
            </Link>
            <Link
              to="/contact"
              className={`${
                isScrolled ? "text-gray-700" : "text-white"
              } hover:text-[#2957c3] transition-colors`}
            >
              Contact Us
            </Link>

            <div className="flex items-center space-x-4">
              <Button variant="ghost" size="sm" onClick={toggleLanguage}>
                <Globe className="h-4 w-4 mr-1" />
                {language}
              </Button>
              <Link to="/dashboard">
                <Button
                  className={
                    isScrolled
                      ? "bg-[#2957c3] text-white"
                      : "bg-white text-[#2957c3]"
                  }
                >
                  Login
                </Button>
              </Link>
            </div>
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden flex items-center">
            <Button variant="ghost" size="sm" onClick={toggleLanguage} className="mr-2">
              <Globe className="h-4 w-4" />
              <span className="sr-only">Toggle Language</span>
            </Button>
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className={`${isScrolled ? "text-gray-800" : "text-white"} focus:outline-none`}
            >
              {isMenuOpen ? (
                <X className="h-6 w-6" />
              ) : (
                <Menu className="h-6 w-6" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="md:hidden pt-4 pb-2">
            <div className="flex flex-col space-y-4 bg-white text-gray-800 p-4 rounded-lg shadow-lg">
              <Link
                to="/"
                className="px-4 py-2 hover:bg-gray-100 rounded-md"
                onClick={() => setIsMenuOpen(false)}
              >
                Home
              </Link>
              <Link
                to="/how-it-works"
                className="px-4 py-2 hover:bg-gray-100 rounded-md"
                onClick={() => setIsMenuOpen(false)}
              >
                How It Works
              </Link>
              <Link
                to="/about-us"
                className="px-4 py-2 hover:bg-gray-100 rounded-md"
                onClick={() => setIsMenuOpen(false)}
              >
                About Us
              </Link>
              <Link
                to="/blog"
                className="px-4 py-2 hover:bg-gray-100 rounded-md"
                onClick={() => setIsMenuOpen(false)}
              >
                Blog & Insights
              </Link>
              <Link
                to="/contact"
                className="px-4 py-2 hover:bg-gray-100 rounded-md"
                onClick={() => setIsMenuOpen(false)}
              >
                Contact Us
              </Link>
              <Link
                to="/dashboard"
                className="px-4 py-2 bg-[#2957c3] text-white rounded-md text-center"
                onClick={() => setIsMenuOpen(false)}
              >
                Login / Sign Up
              </Link>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};
