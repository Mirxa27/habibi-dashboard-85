
import React from "react";
import { MainLayout } from "@/layouts/MainLayout";
import Hero from "@/components/Hero";
import PageSection from "@/components/PageSection";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, Calendar, User, Tag } from "lucide-react";
import { Separator } from "@/components/ui/separator";

// Mock blog data
const blogPosts = [
  {
    id: 1,
    title: "How AI Is Revolutionizing Property Management",
    excerpt: "Discover how artificial intelligence is transforming the short-term rental industry with smart pricing and automated operations.",
    coverImage: "https://images.unsplash.com/photo-1518770660439-4636190af475",
    date: "October 15, 2023",
    author: "Abdullah Mirza",
    categories: ["Technology", "Property Management"],
    readTime: "5 min read"
  },
  {
    id: 2,
    title: "Top Investment Destinations for Short-Term Rentals",
    excerpt: "Explore the most profitable cities and neighborhoods for short-term rental investments in the Middle East.",
    coverImage: "https://images.unsplash.com/photo-1488590528505-98d2b5aba04b",
    date: "September 28, 2023",
    author: "Vladimir Radchenko",
    categories: ["Investment", "Market Research"],
    readTime: "7 min read"
  },
  {
    id: 3,
    title: "5 Tips for Maximizing Airbnb Earnings with Smart Pricing",
    excerpt: "Learn effective strategies to optimize your pricing on Airbnb and other booking platforms to increase your revenue.",
    coverImage: "https://images.unsplash.com/photo-1486312338219-ce68d2c6f44d",
    date: "September 10, 2023",
    author: "Anna Miroshenchinko",
    categories: ["Pricing Strategy", "Hosting Tips"],
    readTime: "4 min read"
  },
  {
    id: 4,
    title: "The Future of Smart Homes in the Hospitality Industry",
    excerpt: "How smart home technology is enhancing guest experiences and streamlining property management.",
    coverImage: "https://images.unsplash.com/photo-1461749280684-dccba630e2f6",
    date: "August 22, 2023",
    author: "Abdullah Mirza",
    categories: ["Technology", "Guest Experience"],
    readTime: "6 min read"
  },
  {
    id: 5,
    title: "Understanding Vacation Rental Regulations in Saudi Arabia",
    excerpt: "A comprehensive guide to navigating the legal landscape for short-term rentals in major Saudi cities.",
    coverImage: "https://images.unsplash.com/photo-1518770660439-4636190af475",
    date: "August 5, 2023",
    author: "Vladimir Radchenko",
    categories: ["Legal", "Regulations"],
    readTime: "8 min read"
  },
  {
    id: 6,
    title: "How to Create Instagrammable Spaces That Guests Love",
    excerpt: "Design tips to make your rental property stand out on social media and attract more bookings.",
    coverImage: "https://images.unsplash.com/photo-1488590528505-98d2b5aba04b",
    date: "July 19, 2023",
    author: "Anna Miroshenchinko",
    categories: ["Design", "Marketing"],
    readTime: "5 min read"
  },
];

const BlogPage = () => {
  return (
    <MainLayout>
      <Hero
        title="Blog & Insights"
        subtitle="Stay informed with the latest trends, tips, and insights about the short-term rental industry"
        imageUrl="/lovable-uploads/3a8b0ffd-83af-452b-88e9-2f501ea9f46c.png"
        height="small"
      />
      
      {/* Blog Content */}
      <PageSection background="white">
        <div className="flex flex-col md:flex-row gap-8">
          {/* Main Content */}
          <div className="w-full md:w-2/3">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {blogPosts.map((post) => (
                <article key={post.id} className="bg-white border rounded-lg overflow-hidden shadow-sm hover:shadow-md transition-shadow">
                  <div className="h-48 overflow-hidden">
                    <img 
                      src={post.coverImage} 
                      alt={post.title}
                      className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                  <div className="p-6">
                    <div className="flex items-center text-sm text-muted-foreground mb-3">
                      <Calendar className="h-3 w-3 mr-1" />
                      <span>{post.date}</span>
                      <span className="mx-2">•</span>
                      <User className="h-3 w-3 mr-1" />
                      <span>{post.author}</span>
                      <span className="mx-2">•</span>
                      <span>{post.readTime}</span>
                    </div>
                    <h3 className="text-xl font-bold mb-2 hover:text-[#2957c3] transition-colors">
                      <a href={`/blog/${post.id}`}>{post.title}</a>
                    </h3>
                    <p className="text-gray-600 mb-4">{post.excerpt}</p>
                    <div className="flex flex-wrap gap-2">
                      {post.categories.map((category, i) => (
                        <span key={i} className="text-xs bg-gray-100 px-2 py-1 rounded-full">
                          {category}
                        </span>
                      ))}
                    </div>
                  </div>
                </article>
              ))}
            </div>
            
            <div className="mt-12 text-center">
              <Button variant="outline" className="px-8">
                Load More Articles
              </Button>
            </div>
          </div>
          
          {/* Sidebar */}
          <div className="w-full md:w-1/3">
            <div className="bg-gray-50 p-6 rounded-lg mb-8">
              <h3 className="text-lg font-semibold mb-4">Search Articles</h3>
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input 
                  type="search" 
                  placeholder="Search..." 
                  className="pl-10 bg-white" 
                />
              </div>
            </div>
            
            <div className="bg-gray-50 p-6 rounded-lg mb-8">
              <h3 className="text-lg font-semibold mb-4">Categories</h3>
              <ul className="space-y-2">
                <li>
                  <a href="#" className="flex items-center justify-between text-gray-600 hover:text-[#2957c3] transition-colors">
                    <span>Property Management</span>
                    <span className="bg-gray-200 text-gray-700 text-xs font-medium px-2 py-0.5 rounded-full">12</span>
                  </a>
                </li>
                <li>
                  <a href="#" className="flex items-center justify-between text-gray-600 hover:text-[#2957c3] transition-colors">
                    <span>Investment Tips</span>
                    <span className="bg-gray-200 text-gray-700 text-xs font-medium px-2 py-0.5 rounded-full">8</span>
                  </a>
                </li>
                <li>
                  <a href="#" className="flex items-center justify-between text-gray-600 hover:text-[#2957c3] transition-colors">
                    <span>Technology</span>
                    <span className="bg-gray-200 text-gray-700 text-xs font-medium px-2 py-0.5 rounded-full">15</span>
                  </a>
                </li>
                <li>
                  <a href="#" className="flex items-center justify-between text-gray-600 hover:text-[#2957c3] transition-colors">
                    <span>Guest Experience</span>
                    <span className="bg-gray-200 text-gray-700 text-xs font-medium px-2 py-0.5 rounded-full">10</span>
                  </a>
                </li>
                <li>
                  <a href="#" className="flex items-center justify-between text-gray-600 hover:text-[#2957c3] transition-colors">
                    <span>Market Insights</span>
                    <span className="bg-gray-200 text-gray-700 text-xs font-medium px-2 py-0.5 rounded-full">7</span>
                  </a>
                </li>
              </ul>
            </div>
            
            <div className="bg-gray-50 p-6 rounded-lg">
              <h3 className="text-lg font-semibold mb-4">Subscribe to Our Newsletter</h3>
              <p className="text-gray-600 mb-4">Get the latest industry insights delivered straight to your inbox.</p>
              <Input 
                type="email" 
                placeholder="Your email address" 
                className="mb-3 bg-white" 
              />
              <Button className="w-full bg-[#2957c3] hover:bg-[#2957c3]/90">
                Subscribe
              </Button>
            </div>
          </div>
        </div>
      </PageSection>
    </MainLayout>
  );
};

export default BlogPage;
