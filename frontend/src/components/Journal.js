import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogTrigger } from "@/components/ui/dialog";
import { Plus, BookOpen } from "lucide-react";
import axios from "axios";
import { toast } from "sonner";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export const Journal = ({ token }) => {
  const [journals, setJournals] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchJournals();
  }, []);

  const fetchJournals = async () => {
    try {
      const response = await axios.get(`${API}/journal/list`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setJournals(response.data);
    } catch (error) {
      console.error('Error fetching journals:', error);
    }
  };

  const createJournal = async () => {
    if (!title.trim() || !content.trim()) {
      toast.error("Please fill in all fields");
      return;
    }

    setLoading(true);
    try {
      await axios.post(
        `${API}/journal/create`,
        { title, content },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success("Journal entry created!");
      setTitle("");
      setContent("");
      setIsOpen(false);
      fetchJournals();
    } catch (error) {
      toast.error("Failed to create journal entry");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <h2 className="font-serif text-3xl font-semibold text-foreground">My Journal</h2>
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button
              data-testid="new-journal-btn"
              className="rounded-full px-6 py-6 font-medium bg-primary text-primary-foreground hover:bg-primary/90 shadow-lg shadow-primary/20"
            >
              <Plus className="w-5 h-5 mr-2" />
              New Entry
            </Button>
          </DialogTrigger>
          <DialogContent data-testid="journal-dialog" className="rounded-2xl max-w-2xl">
            <DialogHeader>
              <DialogTitle className="font-serif text-2xl font-semibold text-foreground">
                Create Journal Entry
              </DialogTitle>
              <DialogDescription className="text-muted-foreground">
                Write about your thoughts, feelings, and experiences.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-6 py-4">
              <div>
                <Label htmlFor="journal-title" className="text-foreground font-medium mb-2 block">
                  Title
                </Label>
                <Input
                  data-testid="journal-title-input"
                  id="journal-title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Give your entry a title..."
                  className="rounded-xl border-muted-foreground/20 bg-muted/30 focus:bg-background h-12 px-4"
                />
              </div>
              <div>
                <Label htmlFor="journal-content" className="text-foreground font-medium mb-2 block">
                  Content
                </Label>
                <Textarea
                  data-testid="journal-content-input"
                  id="journal-content"
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Write your thoughts..."
                  className="rounded-xl border-muted-foreground/20 bg-muted/30 focus:bg-background min-h-[200px]"
                />
              </div>
              <Button
                data-testid="save-journal-btn"
                onClick={createJournal}
                disabled={loading}
                className="w-full rounded-full px-8 py-6 font-medium bg-primary text-primary-foreground hover:bg-primary/90 shadow-lg shadow-primary/20"
              >
                {loading ? "Saving..." : "Save Entry"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {journals.length === 0 ? (
        <Card data-testid="empty-journal-state" className="rounded-2xl border-none shadow-sm bg-card p-12 text-center">
          <BookOpen className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
          <h3 className="font-serif text-2xl font-semibold text-foreground mb-2">Start Journaling</h3>
          <p className="text-muted-foreground mb-6">Reflect on your day and document your journey</p>
          <Button
            data-testid="start-journaling-btn"
            onClick={() => setIsOpen(true)}
            className="rounded-full px-8 py-6 font-medium bg-primary text-primary-foreground hover:bg-primary/90 shadow-lg shadow-primary/20"
          >
            Create First Entry
          </Button>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {journals.map((journal, index) => (
            <motion.div
              key={journal.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              <Card
                data-testid={`journal-card-${index}`}
                className="rounded-2xl border-none shadow-sm hover:shadow-lg transition-all duration-300 bg-card p-6 cursor-pointer"
              >
                <h3 className="font-serif text-xl font-semibold text-foreground mb-2 line-clamp-2">
                  {journal.title}
                </h3>
                <p className="text-sm text-muted-foreground mb-4">
                  {new Date(journal.created_at).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                  })}
                </p>
                <p className="text-base text-muted-foreground line-clamp-4">{journal.content}</p>
              </Card>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Journal;