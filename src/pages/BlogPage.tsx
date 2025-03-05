
import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Navbar } from "@/components/Navbar";
import { Search, Clock, User, ArrowRight, Tag, Calendar } from "lucide-react";

// Blog posts data
const blogPosts = [
  {
    id: 1,
    title: "How AI Boosts Riyadh Property Profits",
    excerpt: "Discover how artificial intelligence is revolutionizing property management in Riyadh, increasing returns by up to 40% for property owners.",
    author: "Abdullah Mirza",
    date: "May 15, 2023",
    readTime: "8 min read",
    category: "Technology",
    image: "https://images.unsplash.com/photo-1550432163-9cb326104944?q=80&w=2670&auto=format&fit=crop",
    featured: true
  },
  {
    id: 2,
    title: "Riyadh's Top 5 Neighborhoods for Property Investment",
    excerpt: "An in-depth analysis of the most promising areas in Riyadh for property investors, with data on ROI and growth potential.",
    author: "Sarah Johnson",
    date: "April 3, 2023",
    readTime: "10 min read",
    category: "Investment",
    image: "https://images.unsplash.com/photo-1495954484750-af469f2f9be5?q=80&w=2670&auto=format&fit=crop",
    featured: false
  },
  {
    id: 3,
    title: "The Rise of Digital Nomads in Saudi Arabia",
    excerpt: "How Saudi Arabia's Vision 2030 and new remote work policies are attracting digital nomads to Riyadh and other cities.",
    author: "Vladimir Radchenko",
    date: "March 22, 2023",
    readTime: "7 min read",
    category: "Trends",
    image: "https://images.unsplash.com/photo-1542744173-8e7e53415bb0?q=80&w=2670&auto=format&fit=crop",
    featured: false
  },
  {
    id: 4,
    title: "Designing the Perfect Short-Term Rental in Riyadh",
    excerpt: "Expert tips on how to design and furnish your Riyadh property to maximize appeal and command premium rates.",
    author: "Anna Miroshenchenko",
    date: "February 18, 2023",
    readTime: "6 min read",
    category: "Design",
    image: "https://images.unsplash.com/photo-1596900779744-2bdc4a90509a?q=80&w=2668&auto=format&fit=crop",
    featured: false
  },
  {
    id: 5,
    title: "Understanding Saudi Arabia's Rental Laws for Property Owners",
    excerpt: "A comprehensive guide to navigating the legal aspects of property rental in Saudi Arabia, with insights from legal experts.",
    author: "Mohammad Al-Qahtani",
    date: "January 30, 2023",
    readTime: "12 min read",
    category: "Legal",
    image: "https://images.unsplash.com/photo-1589829545856-d10d557cf95f?q=80&w=2670&auto=format&fit=crop",
    featured: false
  },
  {
    id: 6,
    title: "Sustainable Property Management Practices in Riyadh",
    excerpt: "How eco-friendly property management is gaining traction in Riyadh and contributing to Saudi Arabia's sustainability goals.",
    author: "Fatima Al-Saud",
    date: "January 12, 2023",
    readTime: "9 min read",
    category: "Sustainability",
    image: "https://images.unsplash.com/photo-1605142859862-978be7eba909?q=80&w=2670&auto=format&fit=crop",
    featured: false
  }
];

// Categories
const categories = [
  "All",
  "Technology",
  "Investment",
  "Trends",
  "Design",
  "Legal",
  "Sustainability"
];

const BlogPage = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  
  // Filter posts based on search term and category
  const filteredPosts = blogPosts.filter(post => {
    const matchesSearch = post.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                           post.excerpt.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = activeCategory === "All" || post.category === activeCategory;
    return matchesSearch && matchesCategory;
  });
  
  const featuredPost = blogPosts.find(post => post.featured);
  
  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      
      {/* Hero Section */}
      <section className="pt-32 pb-16 bg-gradient-to-b from-[#2957c3]/10 to-white">
        <div className="container mx-auto px-6">
          <div className="max-w-4xl mx-auto">
            <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
              Blog & Insights
            </h1>
            <p className="text-xl text-gray-600 mb-8">
              Stay updated with the latest trends, tips, and insights on Riyadh's property market, 
              investment opportunities, and hospitality industry.
            </p>
            
            <div className="relative">
              <Input 
                type="text" 
                placeholder="Search articles..." 
                className="pl-10 pr-4 py-3 w-full text-base"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
            </div>
          </div>
        </div>
      </section>
      
      {/* Categories */}
      <section className="py-6 bg-white border-b">
        <div className="container mx-auto px-6">
          <div className="flex flex-wrap justify-center gap-2 md:gap-4">
            {categories.map((category) => (
              <Button 
                key={category} 
                variant={activeCategory === category ? "default" : "outline"}
                className={activeCategory === category ? "bg-[#2957c3]" : ""}
                onClick={() => setActiveCategory(category)}
              >
                {category}
              </Button>
            ))}
          </div>
        </div>
      </section>
      
      {/* Featured Post */}
      {featuredPost && (
        <section className="py-12 bg-white">
          <div className="container mx-auto px-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-8">Featured Article</h2>
            
            <div className="bg-white rounded-xl overflow-hidden shadow-lg">
              <div className="md:flex">
                <div className="md:w-1/2">
                  <img 
                    src={featuredPost.image} 
                    alt={featuredPost.title}
                    className="w-full h-72 md:h-full object-cover"
                  />
                </div>
                <div className="md:w-1/2 p-6 md:p-8">
                  <div className="flex items-center mb-4">
                    <span className="bg-[#2957c3]/10 text-[#2957c3] text-sm font-medium px-3 py-1 rounded-full">
                      {featuredPost.category}
                    </span>
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-4">{featuredPost.title}</h3>
                  <p className="text-gray-600 mb-6">{featuredPost.excerpt}</p>
                  
                  <div className="flex items-center text-sm text-gray-500 mb-6">
                    <User className="h-4 w-4 mr-1" />
                    <span className="mr-4">{featuredPost.author}</span>
                    <Calendar className="h-4 w-4 mr-1" />
                    <span className="mr-4">{featuredPost.date}</span>
                    <Clock className="h-4 w-4 mr-1" />
                    <span>{featuredPost.readTime}</span>
                  </div>
                  
                  <Button className="bg-[#2957c3]">
                    Read Article <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}
      
      {/* All Posts */}
      <section className="py-12 bg-gray-50">
        <div className="container mx-auto px-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-8">Latest Articles</h2>
          
          {filteredPosts.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-500 text-lg">No articles found matching your criteria.</p>
              <Button 
                variant="link" 
                className="mt-4 text-[#2957c3]"
                onClick={() => {
                  setSearchTerm("");
                  setActiveCategory("All");
                }}
              >
                Clear filters
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {filteredPosts.map((post) => (
                <div key={post.id} className="bg-white rounded-xl overflow-hidden shadow-md hover:shadow-lg transition-shadow">
                  <div className="h-52 overflow-hidden">
                    <img 
                      src={post.image} 
                      alt={post.title}
                      className="w-full h-full object-cover transition-transform hover:scale-105"
                    />
                  </div>
                  <div className="p-6">
                    <div className="flex items-center mb-3">
                      <span className="bg-[#2957c3]/10 text-[#2957c3] text-xs font-medium px-2 py-1 rounded-full">
                        {post.category}
                      </span>
                    </div>
                    <h3 className="text-xl font-bold text-gray-900 mb-3">{post.title}</h3>
                    <p className="text-gray-600 mb-4 text-sm">{post.excerpt}</p>
                    
                    <div className="flex items-center text-xs text-gray-500 mb-4">
                      <User className="h-3 w-3 mr-1" />
                      <span className="mr-3">{post.author}</span>
                      <Clock className="h-3 w-3 mr-1" />
                      <span>{post.readTime}</span>
                    </div>
                    
                    <Button variant="link" className="p-0 text-[#2957c3]">
                      Read More <ArrowRight className="ml-1 h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
          
          {filteredPosts.length > 0 && (
            <div className="mt-12 text-center">
              <Button className="bg-[#2957c3]">
                Load More Articles
              </Button>
            </div>
          )}
        </div>
      </section>
      
      {/* Newsletter */}
      <section className="py-16 bg-[#2957c3]/10">
        <div className="container mx-auto px-6">
          <div className="max-w-3xl mx-auto text-center">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Stay Updated</h2>
            <p className="text-lg text-gray-600 mb-8">
              Subscribe to our newsletter to receive the latest insights on Riyadh's property market, 
              investment tips, and HabibiStay news.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-3 max-w-lg mx-auto">
              <Input 
                type="email" 
                placeholder="Your email address" 
                className="flex-grow"
              />
              <Button className="bg-[#2957c3]">
                Subscribe
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Footer would go here, but we'll create a reusable Footer component later */}
    </div>
  );
};

export default BlogPage;
