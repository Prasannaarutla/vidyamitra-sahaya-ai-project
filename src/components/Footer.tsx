import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { Github, Mail, Twitter, Linkedin } from "lucide-react";

const Footer = () => {
  return (
    <footer className="bg-foreground text-background">
      <div className="container mx-auto px-4 py-12">
        <div className="grid md:grid-cols-4 gap-8">
          {/* Brand Column */}
          <div className="col-span-1 md:col-span-2">
            <div className="flex items-center space-x-2 mb-4">
              <img 
                src="/lovable-uploads/5c79d146-4530-4b7f-a49b-f9d38d0419ad.png" 
                alt="VidyaMitra Logo" 
                className="h-10 w-auto brightness-0 invert"
              />
            </div>
            <p className="text-background/80 mb-6 max-w-md">
              VidyaMitra is democratizing education by providing AI-powered tutoring 
              in regional languages, bridging the digital divide for millions of 
              Indian students.
            </p>
            <Badge className="mb-4 bg-secondary text-white">
              Tech4Good Initiative
            </Badge>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-semibold mb-4">Quick Links</h3>
            <ul className="space-y-2 text-background/80">
              <li><a href="#features" className="hover:text-background transition-colors">Features</a></li>
              <li><a href="#how-it-works" className="hover:text-background transition-colors">How It Works</a></li>
              <li><a href="#languages" className="hover:text-background transition-colors">Languages</a></li>
              <li><a href="#about" className="hover:text-background transition-colors">About</a></li>
            </ul>
          </div>

          {/* Contact & Support */}
          <div>
            <h3 className="font-semibold mb-4">Get in Touch</h3>
            <div className="space-y-4">
              <div className="flex space-x-3">
                <Button variant="ghost" size="icon" className="text-background/80 hover:text-background hover:bg-background/10">
                  <Github className="h-5 w-5" />
                </Button>
                <Button variant="ghost" size="icon" className="text-background/80 hover:text-background hover:bg-background/10">
                  <Mail className="h-5 w-5" />
                </Button>
                <Button variant="ghost" size="icon" className="text-background/80 hover:text-background hover:bg-background/10">
                  <Twitter className="h-5 w-5" />
                </Button>
                <Button variant="ghost" size="icon" className="text-background/80 hover:text-background hover:bg-background/10">
                  <Linkedin className="h-5 w-5" />
                </Button>
              </div>
              <p className="text-background/80 text-sm">
                Open source project - contributions welcome!
              </p>
            </div>
          </div>
        </div>

        <Separator className="my-8 bg-background/20" />

        <div className="flex flex-col md:flex-row justify-between items-center">
          <p className="text-background/60 text-sm">
            © 2024 VidyaMitra. Built with ❤️ for inclusive education.
          </p>
          <div className="flex space-x-6 mt-4 md:mt-0">
            <a href="#" className="text-background/60 hover:text-background text-sm transition-colors">
              Privacy Policy
            </a>
            <a href="#" className="text-background/60 hover:text-background text-sm transition-colors">
              Terms of Service
            </a>
            <a href="#" className="text-background/60 hover:text-background text-sm transition-colors">
              Open Source
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;