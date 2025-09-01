import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";

const languageIcons: Record<string, { icon: string; color: string }> = {
  'Python': { icon: 'fab fa-python', color: '#3776ab' },
  'JavaScript': { icon: 'fab fa-js-square', color: '#f7df1e' },
  'Java': { icon: 'fab fa-java', color: '#ed8b00' },
  'C++': { icon: 'fas fa-code', color: '#00599c' },
  'Go': { icon: 'fab fa-golang', color: '#00add8' },
  'Rust': { icon: 'fab fa-rust', color: '#000000' },
  'TypeScript': { icon: 'fab fa-js-square', color: '#3178c6' },
  'Swift': { icon: 'fab fa-swift', color: '#fa7343' },
  'C#': { icon: 'fab fa-microsoft', color: '#239120' },
  'Ruby': { icon: 'fas fa-gem', color: '#cc342d' },
  'PHP': { icon: 'fab fa-php', color: '#777bb4' },
  'Kotlin': { icon: 'fab fa-java', color: '#7f52ff' },
};

export default function LanguagesGrid() {
  const { isAuthenticated } = useAuth();
  
  const { data: languages, isLoading } = useQuery({
    queryKey: ["/api/languages"],
  });

  return (
    <section className="py-16 bg-muted/30">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold mb-4" data-testid="languages-title">
            Choose Your Programming Language
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto" data-testid="languages-description">
            Start with any language and progress through beginner to advanced levels with our interactive curriculum.
          </p>
        </div>
        
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 max-w-6xl mx-auto">
          {isLoading ? (
            // Loading skeletons
            [...Array(8)].map((_, i) => (
              <Card key={i} className="p-6">
                <CardContent className="p-0">
                  <Skeleton className="w-12 h-12 rounded-lg mb-4" />
                  <Skeleton className="h-6 w-3/4 mb-2" />
                  <Skeleton className="h-4 w-full mb-4" />
                  <div className="flex items-center justify-between">
                    <Skeleton className="h-6 w-16" />
                    <Skeleton className="h-4 w-12" />
                  </div>
                </CardContent>
              </Card>
            ))
          ) : languages && languages.length > 0 ? (
            // Actual language cards
            languages.map((language) => {
              const languageConfig = languageIcons[language.name] || { 
                icon: 'fas fa-code', 
                color: language.color 
              };
              
              const CardComponent = isAuthenticated ? Link : 'div';
              const cardProps = isAuthenticated 
                ? { href: `/language/${language.id}` }
                : {};
              
              return (
                <CardComponent 
                  key={language.id} 
                  {...cardProps}
                  className={`bg-card border border-border rounded-xl p-6 hover:shadow-lg transition-all duration-300 group ${
                    isAuthenticated ? 'cursor-pointer' : 'cursor-default'
                  }`}
                  data-testid={`language-card-${language.id}`}
                >
                  <div 
                    className="w-12 h-12 rounded-lg flex items-center justify-center mb-4 group-hover:scale-110 transition-transform"
                    style={{ backgroundColor: languageConfig.color }}
                  >
                    <i className={`${languageConfig.icon} text-white text-xl`}></i>
                  </div>
                  
                  <h3 className="font-semibold mb-2" data-testid={`language-name-${language.id}`}>
                    {language.name}
                  </h3>
                  
                  <p className="text-sm text-muted-foreground mb-4 line-clamp-2" data-testid={`language-description-${language.id}`}>
                    {language.description}
                  </p>
                  
                  <div className="flex items-center justify-between">
                    <Badge 
                      variant={language.difficulty === 'beginner' ? 'default' : 
                              language.difficulty === 'intermediate' ? 'secondary' : 'destructive'}
                      className="text-xs"
                      data-testid={`language-difficulty-${language.id}`}
                    >
                      {language.difficulty}
                    </Badge>
                    <span className="text-xs text-muted-foreground" data-testid={`language-lessons-${language.id}`}>
                      View lessons
                    </span>
                  </div>
                </CardComponent>
              );
            })
          ) : (
            // Empty state
            <div className="col-span-full text-center py-12">
              <p className="text-muted-foreground">No programming languages available at the moment.</p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
