import { Link } from "wouter";
import { Code } from "lucide-react";

const footerLinks = {
  platform: [
    { name: "Languages", href: "/" },
    { name: "Courses", href: "/" },
    { name: "Projects", href: "#" },
    { name: "Certificates", href: "#" },
  ],
  community: [
    { name: "Forum", href: "#" },
    { name: "Discord", href: "#" },
    { name: "Blog", href: "#" },
    { name: "Newsletter", href: "#" },
  ],
  support: [
    { name: "Help Center", href: "#" },
    { name: "Contact Us", href: "#" },
    { name: "Privacy Policy", href: "#" },
    { name: "Terms of Service", href: "#" },
  ],
};

const socialLinks = [
  { name: "Twitter", href: "#", icon: "fab fa-twitter" },
  { name: "GitHub", href: "#", icon: "fab fa-github" },
  { name: "Discord", href: "#", icon: "fab fa-discord" },
  { name: "LinkedIn", href: "#", icon: "fab fa-linkedin" },
];

export default function Footer() {
  return (
    <footer className="bg-card border-t border-border py-16">
      <div className="container mx-auto px-4">
        <div className="max-w-6xl mx-auto">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            <div>
              <Link href="/" className="flex items-center space-x-2 mb-4" data-testid="footer-logo">
                <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                  <Code className="w-4 h-4 text-primary-foreground" />
                </div>
                <span className="text-xl font-bold">Mike learn hub</span>
              </Link>
              <p className="text-muted-foreground mb-4" data-testid="footer-description">
                Master programming languages through interactive learning and real-world practice.
              </p>
              <div className="flex space-x-4">
                {socialLinks.map((social) => (
                  <a
                    key={social.name}
                    href={social.href}
                    className="text-muted-foreground hover:text-primary transition-colors"
                    data-testid={`social-${social.name.toLowerCase()}`}
                    aria-label={social.name}
                  >
                    <i className={social.icon}></i>
                  </a>
                ))}
              </div>
            </div>
            
            <div>
              <h4 className="font-semibold mb-4" data-testid="footer-platform-title">
                Platform
              </h4>
              <ul className="space-y-2">
                {footerLinks.platform.map((link) => (
                  <li key={link.name}>
                    <Link
                      href={link.href}
                      className="text-muted-foreground hover:text-primary transition-colors"
                      data-testid={`footer-platform-${link.name.toLowerCase().replace(' ', '-')}`}
                    >
                      {link.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            
            <div>
              <h4 className="font-semibold mb-4" data-testid="footer-community-title">
                Community
              </h4>
              <ul className="space-y-2">
                {footerLinks.community.map((link) => (
                  <li key={link.name}>
                    <a
                      href={link.href}
                      className="text-muted-foreground hover:text-primary transition-colors"
                      data-testid={`footer-community-${link.name.toLowerCase().replace(' ', '-')}`}
                    >
                      {link.name}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
            
            <div>
              <h4 className="font-semibold mb-4" data-testid="footer-support-title">
                Support
              </h4>
              <ul className="space-y-2">
                {footerLinks.support.map((link) => (
                  <li key={link.name}>
                    <a
                      href={link.href}
                      className="text-muted-foreground hover:text-primary transition-colors"
                      data-testid={`footer-support-${link.name.toLowerCase().replace(' ', '-')}`}
                    >
                      {link.name}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
          
          <div className="border-t border-border pt-8 text-center text-muted-foreground">
            <p data-testid="footer-copyright">
              &copy; 2024 Mike learn hub. All rights reserved. Built with ❤️ for developers.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
