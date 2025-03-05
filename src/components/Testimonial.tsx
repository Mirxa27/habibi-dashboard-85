
import React from "react";
import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { QuoteIcon } from "lucide-react";

interface TestimonialProps {
  quote: string;
  author: string;
  role?: string;
  avatarUrl?: string;
  className?: string;
}

const Testimonial: React.FC<TestimonialProps> = ({
  quote,
  author,
  role,
  avatarUrl,
  className,
}) => {
  const initials = author
    .split(' ')
    .map(part => part[0])
    .join('')
    .toUpperCase()
    .substring(0, 2);

  return (
    <div className={cn("bg-white p-6 rounded-lg shadow-sm", className)}>
      <QuoteIcon className="h-8 w-8 text-[#2957c3]/30 mb-4" />
      <p className="text-lg italic mb-6">{quote}</p>
      <div className="flex items-center">
        <Avatar className="h-12 w-12 mr-4">
          {avatarUrl && <AvatarImage src={avatarUrl} alt={author} />}
          <AvatarFallback>{initials}</AvatarFallback>
        </Avatar>
        <div>
          <p className="font-semibold">{author}</p>
          {role && <p className="text-sm text-muted-foreground">{role}</p>}
        </div>
      </div>
    </div>
  );
};

export default Testimonial;
