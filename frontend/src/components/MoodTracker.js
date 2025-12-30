import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Smile, Frown, Meh, AlertCircle } from "lucide-react";
import axios from "axios";
import { toast } from "sonner";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const moods = [
  { value: "happy", label: "Happy", icon: Smile, color: "#8FBC8F" },
  { value: "calm", label: "Calm", icon: Meh, color: "#87CEEB" },
  { value: "anxious", label: "Anxious", icon: AlertCircle, color: "#E07A5F" },
  { value: "sad", label: "Sad", icon: Frown, color: "#708090" }
];

export const MoodTracker = ({ token }) => {
  const [selectedMood, setSelectedMood] = useState("");
  const [note, setNote] = useState("");
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      const response = await axios.get(`${API}/mood/history`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setHistory(response.data);
    } catch (error) {
      console.error('Error fetching mood history:', error);
    }
  };

  const trackMood = async () => {
    if (!selectedMood) {
      toast.error("Please select a mood");
      return;
    }

    setLoading(true);
    try {
      await axios.post(
        `${API}/mood/track`,
        { mood: selectedMood, note },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success("Mood tracked successfully!");
      setSelectedMood("");
      setNote("");
      fetchHistory();
    } catch (error) {
      toast.error("Failed to track mood");
    } finally {
      setLoading(false);
    }
  };

  const chartData = history.slice(0, 14).reverse().map((entry) => ({
    date: new Date(entry.timestamp).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    value: entry.mood === 'happy' ? 4 : entry.mood === 'calm' ? 3 : entry.mood === 'anxious' ? 2 : 1
  }));

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <Card data-testid="mood-tracker-card" className="rounded-2xl border-none shadow-sm bg-card p-8 lg:col-span-1">
        <h2 className="font-serif text-2xl font-semibold text-foreground mb-6">How are you feeling?</h2>

        <div className="grid grid-cols-2 gap-4 mb-6">
          {moods.map((mood) => {
            const Icon = mood.icon;
            return (
              <motion.button
                key={mood.value}
                data-testid={`mood-${mood.value}`}
                onClick={() => setSelectedMood(mood.value)}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className={`p-6 rounded-2xl border-2 transition-all ${
                  selectedMood === mood.value
                    ? 'border-primary bg-primary/10'
                    : 'border-border hover:border-primary/50'
                }`}
              >
                <Icon className="w-12 h-12 mx-auto mb-2" style={{ color: mood.color }} />
                <p className="font-medium text-foreground">{mood.label}</p>
              </motion.button>
            );
          })}
        </div>

        <div className="mb-6">
          <Label htmlFor="mood-note" className="text-foreground font-medium mb-2 block">
            Add a note (optional)
          </Label>
          <Textarea
            data-testid="mood-note-input"
            id="mood-note"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="What's on your mind?"
            className="rounded-xl border-muted-foreground/20 bg-muted/30 focus:bg-background min-h-[100px]"
          />
        </div>

        <Button
          data-testid="track-mood-btn"
          onClick={trackMood}
          disabled={loading || !selectedMood}
          className="w-full rounded-full px-8 py-6 font-medium bg-primary text-primary-foreground hover:bg-primary/90 shadow-lg shadow-primary/20"
        >
          {loading ? "Saving..." : "Track Mood"}
        </Button>
      </Card>

      <Card data-testid="mood-history-card" className="rounded-2xl border-none shadow-sm bg-card p-8 lg:col-span-2">
        <h2 className="font-serif text-2xl font-semibold text-foreground mb-6">Your Mood Journey</h2>

        {chartData.length > 0 ? (
          <div className="mb-8">
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="date" stroke="hsl(var(--muted-foreground))" />
                <YAxis 
                  stroke="hsl(var(--muted-foreground))" 
                  ticks={[1, 2, 3, 4]}
                  tickFormatter={(value) => ['Sad', 'Anxious', 'Calm', 'Happy'][value - 1]}
                />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'hsl(var(--card))', 
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '12px'
                  }}
                />
                <Line 
                  type="monotone" 
                  dataKey="value" 
                  stroke="hsl(var(--primary))" 
                  strokeWidth={3}
                  dot={{ fill: 'hsl(var(--primary))', r: 5 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="text-center py-12">
            <p className="text-muted-foreground">Start tracking your mood to see your journey!</p>
          </div>
        )}

        <div className="space-y-3 max-h-96 overflow-y-auto">
          {history.map((entry, index) => {
            const moodData = moods.find(m => m.value === entry.mood);
            const Icon = moodData?.icon || Meh;
            return (
              <motion.div
                key={entry.id}
                data-testid={`mood-entry-${index}`}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                className="flex items-start gap-4 p-4 rounded-xl bg-muted/30 hover:bg-muted/50 transition-colors"
              >
                <Icon className="w-8 h-8 flex-shrink-0 mt-1" style={{ color: moodData?.color }} />
                <div className="flex-1">
                  <div className="flex justify-between items-start">
                    <p className="font-semibold text-foreground capitalize">{entry.mood}</p>
                    <p className="text-sm text-muted-foreground">
                      {new Date(entry.timestamp).toLocaleDateString()}
                    </p>
                  </div>
                  {entry.note && (
                    <p className="text-sm text-muted-foreground mt-1">{entry.note}</p>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      </Card>
    </div>
  );
};

export default MoodTracker;