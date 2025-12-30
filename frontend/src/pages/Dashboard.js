import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { MessageCircle, TrendingUp, BookOpen, LogOut, Plus, Heart } from "lucide-react";
import ChatInterface from "@/components/ChatInterface";
import MoodTracker from "@/components/MoodTracker";
import Journal from "@/components/Journal";
import CrisisResources from "@/components/CrisisResources";
import axios from "axios";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export default function Dashboard({ user, token, onLogout }) {
  const [activeTab, setActiveTab] = useState("chat");
  const [sessions, setSessions] = useState([]);
  const [activeSessionId, setActiveSessionId] = useState(null);

  useEffect(() => {
    if (activeTab === "chat") {
      fetchSessions();
    }
  }, [activeTab]);

  const fetchSessions = async () => {
    try {
      const response = await axios.get(`${API}/chat/sessions`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setSessions(response.data);
      if (response.data.length > 0 && !activeSessionId) {
        setActiveSessionId(response.data[0].id);
      }
    } catch (error) {
      console.error('Error fetching sessions:', error);
    }
  };

  const createNewSession = async () => {
    try {
      const response = await axios.post(
        `${API}/chat/session`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setSessions([response.data, ...sessions]);
      setActiveSessionId(response.data.id);
    } catch (error) {
      console.error('Error creating session:', error);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-3">
              <Heart className="w-8 h-8 text-primary" />
              <div>
                <h1 className="font-serif text-2xl font-semibold text-foreground">MindfulChat</h1>
                <p className="text-sm text-muted-foreground">Welcome back, {user?.name || 'User'}</p>
              </div>
            </div>
            <Button
              data-testid="logout-btn"
              onClick={onLogout}
              variant="ghost"
              className="hover:bg-primary/5 text-primary rounded-full"
            >
              <LogOut className="w-5 h-5 mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList data-testid="dashboard-tabs" className="grid w-full grid-cols-4 mb-8 bg-muted/30 rounded-full p-1">
            <TabsTrigger data-testid="chat-tab" value="chat" className="rounded-full data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
              <MessageCircle className="w-5 h-5 mr-2" />
              Chat
            </TabsTrigger>
            <TabsTrigger data-testid="mood-tab" value="mood" className="rounded-full data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
              <TrendingUp className="w-5 h-5 mr-2" />
              Mood
            </TabsTrigger>
            <TabsTrigger data-testid="journal-tab" value="journal" className="rounded-full data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
              <BookOpen className="w-5 h-5 mr-2" />
              Journal
            </TabsTrigger>
            <TabsTrigger data-testid="resources-tab" value="resources" className="rounded-full data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
              <Heart className="w-5 h-5 mr-2" />
              Resources
            </TabsTrigger>
          </TabsList>

          <TabsContent value="chat" className="mt-0">
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
              <Card data-testid="chat-sessions-sidebar" className="rounded-2xl border-none shadow-sm bg-card p-6 lg:col-span-1">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="font-sans font-semibold text-lg text-foreground">Conversations</h3>
                  <Button
                    data-testid="new-chat-btn"
                    onClick={createNewSession}
                    size="sm"
                    className="rounded-full bg-primary text-primary-foreground hover:bg-primary/90"
                  >
                    <Plus className="w-4 h-4" />
                  </Button>
                </div>
                <div className="space-y-2 max-h-[calc(100vh-280px)] overflow-y-auto">
                  {sessions.map((session) => (
                    <button
                      key={session.id}
                      data-testid={`session-${session.id}`}
                      onClick={() => setActiveSessionId(session.id)}
                      className={`w-full text-left p-3 rounded-xl transition-colors ${
                        activeSessionId === session.id
                          ? 'bg-primary/10 text-primary'
                          : 'hover:bg-muted/50 text-foreground'
                      }`}
                    >
                      <p className="font-medium truncate">{session.title}</p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {new Date(session.updated_at).toLocaleDateString()}
                      </p>
                    </button>
                  ))}
                  {sessions.length === 0 && (
                    <p className="text-center text-muted-foreground text-sm py-8">
                      No conversations yet.
                      <br />
                      Click + to start
                    </p>
                  )}
                </div>
              </Card>

              <div className="lg:col-span-3">
                {activeSessionId ? (
                  <ChatInterface sessionId={activeSessionId} token={token} />
                ) : (
                  <Card className="rounded-2xl border-none shadow-sm bg-card p-12 text-center">
                    <MessageCircle className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                    <h3 className="font-serif text-2xl font-semibold text-foreground mb-2">Start a Conversation</h3>
                    <p className="text-muted-foreground mb-6">Create a new chat to begin your mental wellness journey</p>
                    <Button
                      data-testid="start-chat-btn"
                      onClick={createNewSession}
                      className="rounded-full px-8 py-6 font-medium bg-primary text-primary-foreground hover:bg-primary/90 shadow-lg shadow-primary/20"
                    >
                      Start Chatting
                    </Button>
                  </Card>
                )}
              </div>
            </div>
          </TabsContent>

          <TabsContent value="mood" className="mt-0">
            <MoodTracker token={token} />
          </TabsContent>

          <TabsContent value="journal" className="mt-0">
            <Journal token={token} />
          </TabsContent>

          <TabsContent value="resources" className="mt-0">
            <CrisisResources />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}