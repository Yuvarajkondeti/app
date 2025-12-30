import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Phone, MessageCircle, Globe, Heart } from "lucide-react";
import { motion } from "framer-motion";

const resources = [
  {
    title: "National Suicide Prevention Lifeline",
    description: "24/7 free and confidential support",
    contact: "988",
    icon: Phone,
    color: "#E07A5F"
  },
  {
    title: "Crisis Text Line",
    description: "Text HOME to connect with a counselor",
    contact: "741741",
    icon: MessageCircle,
    color: "#87CEEB"
  },
  {
    title: "SAMHSA National Helpline",
    description: "Treatment referral and information service",
    contact: "1-800-662-4357",
    icon: Phone,
    color: "#8FBC8F"
  },
  {
    title: "Mental Health America",
    description: "Resources and screening tools",
    contact: "Visit Website",
    url: "https://mhanational.org",
    icon: Globe,
    color: "#708090"
  }
];

const selfCareActivities = [
  "Take a 10-minute walk in nature",
  "Practice deep breathing for 5 minutes",
  "Write down 3 things you're grateful for",
  "Connect with a friend or loved one",
  "Listen to your favorite calming music",
  "Try a guided meditation",
  "Engage in a creative activity",
  "Get quality sleep (7-9 hours)"
];

export const CrisisResources = () => {
  return (
    <div className="space-y-8">
      <div>
        <h2 className="font-serif text-3xl font-semibold text-foreground mb-2">Crisis Resources</h2>
        <p className="text-base text-muted-foreground">You're not alone. Help is available 24/7.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {resources.map((resource, index) => {
          const Icon = resource.icon;
          return (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card
                data-testid={`resource-card-${index}`}
                className="rounded-2xl border-none shadow-sm hover:shadow-lg transition-all duration-300 bg-card p-8"
              >
                <div className="flex items-start gap-4">
                  <div
                    className="p-4 rounded-2xl"
                    style={{ backgroundColor: `${resource.color}20` }}
                  >
                    <Icon className="w-8 h-8" style={{ color: resource.color }} />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-sans font-semibold text-lg text-foreground mb-2">
                      {resource.title}
                    </h3>
                    <p className="text-sm text-muted-foreground mb-4">{resource.description}</p>
                    {resource.url ? (
                      <a
                        data-testid={`resource-link-${index}`}
                        href={resource.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-primary hover:underline font-medium"
                      >
                        {resource.contact}
                      </a>
                    ) : (
                      <a
                        data-testid={`resource-contact-${index}`}
                        href={`tel:${resource.contact.replace(/\D/g, '')}`}
                        className="text-primary hover:underline font-medium text-xl"
                      >
                        {resource.contact}
                      </a>
                    )}
                  </div>
                </div>
              </Card>
            </motion.div>
          );
        })}
      </div>

      <Card data-testid="self-care-card" className="rounded-2xl border-none shadow-sm bg-card p-8">
        <div className="flex items-center gap-3 mb-6">
          <Heart className="w-8 h-8 text-accent" />
          <h3 className="font-serif text-2xl font-semibold text-foreground">Self-Care Activities</h3>
        </div>
        <p className="text-base text-muted-foreground mb-6">
          Small steps can make a big difference. Try one of these activities today:
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {selfCareActivities.map((activity, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.05 }}
              data-testid={`self-care-activity-${index}`}
              className="flex items-start gap-3 p-4 rounded-xl bg-muted/30 hover:bg-muted/50 transition-colors"
            >
              <div className="w-2 h-2 rounded-full bg-accent mt-2 flex-shrink-0" />
              <p className="text-base text-foreground">{activity}</p>
            </motion.div>
          ))}
        </div>
      </Card>

      <Card data-testid="emergency-notice" className="rounded-2xl border-2 border-destructive/30 bg-destructive/5 p-6">
        <div className="flex items-start gap-4">
          <div className="p-3 rounded-full bg-destructive/20">
            <Phone className="w-6 h-6 text-destructive" />
          </div>
          <div>
            <h4 className="font-sans font-semibold text-lg text-destructive mb-2">
              If this is an emergency
            </h4>
            <p className="text-base text-foreground mb-4">
              If you or someone you know is in immediate danger, please call 911 or go to the nearest emergency room.
            </p>
            <Button
              data-testid="call-911-btn"
              asChild
              className="rounded-full px-6 py-3 bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              <a href="tel:911">Call 911</a>
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default CrisisResources;