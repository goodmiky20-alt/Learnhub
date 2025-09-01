import { useState } from "react";
import { Play, Pause, Volume2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

interface YouTubePlayerProps {
  videoUrl: string;
  title?: string;
  thumbnail?: string;
  className?: string;
}

export default function YouTubePlayer({ 
  videoUrl, 
  title, 
  thumbnail, 
  className = "" 
}: YouTubePlayerProps) {
  const [isPlaying, setIsPlaying] = useState(false);

  // Extract YouTube video ID from URL
  const getVideoId = (url: string): string | null => {
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
    const match = url.match(regExp);
    return match && match[2].length === 11 ? match[2] : null;
  };

  const videoId = getVideoId(videoUrl);
  
  if (!videoId) {
    return (
      <Card className={`w-full ${className}`}>
        <CardContent className="p-6">
          <div className="text-center text-muted-foreground">
            Invalid YouTube URL
          </div>
        </CardContent>
      </Card>
    );
  }

  const embedUrl = `https://www.youtube.com/embed/${videoId}?autoplay=0&rel=0&modestbranding=1`;
  const thumbnailUrl = thumbnail || `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`;

  const handlePlay = () => {
    setIsPlaying(true);
  };

  return (
    <Card className={`w-full overflow-hidden ${className}`} data-testid="youtube-player">
      <CardContent className="p-0">
        <div className="relative aspect-video bg-black">
          {!isPlaying ? (
            // Show thumbnail with play button
            <div className="relative w-full h-full group cursor-pointer" onClick={handlePlay}>
              <img
                src={thumbnailUrl}
                alt={title || "Tutorial video"}
                className="w-full h-full object-cover"
                onError={(e) => {
                  // Fallback to default YouTube thumbnail
                  const target = e.target as HTMLImageElement;
                  target.src = `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;
                }}
              />
              <div className="absolute inset-0 bg-black/20 group-hover:bg-black/30 transition-colors" />
              <div className="absolute inset-0 flex items-center justify-center">
                <Button
                  size="lg"
                  className="rounded-full w-16 h-16 bg-red-600 hover:bg-red-700 border-0"
                  data-testid="play-button"
                >
                  <Play className="w-6 h-6 text-white ml-1" fill="currentColor" />
                </Button>
              </div>
              {title && (
                <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-4">
                  <h3 className="text-white text-lg font-semibold" data-testid="video-title">
                    {title}
                  </h3>
                </div>
              )}
            </div>
          ) : (
            // Show embedded YouTube player
            <iframe
              src={embedUrl}
              title={title || "YouTube Tutorial"}
              className="w-full h-full"
              frameBorder="0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              data-testid="youtube-iframe"
            />
          )}
        </div>
        
        {isPlaying && (
          <div className="p-4 bg-muted/30">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setIsPlaying(false)}
                  data-testid="pause-button"
                >
                  <Pause className="w-4 h-4" />
                  <span className="ml-1">Pause</span>
                </Button>
              </div>
              <div className="text-sm text-muted-foreground">
                YouTube Tutorial
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}