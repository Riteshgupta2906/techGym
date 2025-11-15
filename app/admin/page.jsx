"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { getCurrentCycleDay } from "@/lib/scoring";
import { Plus, Save, LogOut, Calendar } from "lucide-react";

export default function AdminPage() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const [password, setPassword] = useState("");
  const [participants, setParticipants] = useState([]);
  const [newParticipantName, setNewParticipantName] = useState("");
  const [showAddForm, setShowAddForm] = useState(false);
  const [entries, setEntries] = useState({});
  const [loading, setLoading] = useState(false);
  const [loginLoading, setLoginLoading] = useState(false);
  const [saveMessage, setSaveMessage] = useState("");
  const [cycle, setCycle] = useState(null);
  const [cycleInfo, setCycleInfo] = useState(null);
  const [showCycleSetup, setShowCycleSetup] = useState(false);

  // Check authentication status on mount
  useEffect(() => {
    checkAuth();
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      loadCycle();
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (cycle) {
      const info = getCurrentCycleDay(cycle.startDate);
      setCycleInfo(info);
      if (info.day) {
        loadParticipants();
        loadEntries(info.day, cycle.id);
      }
    }
  }, [cycle]);

  const checkAuth = async () => {
    try {
      const res = await fetch("/api/auth/verify");
      const data = await res.json();
      setIsAuthenticated(data.authenticated);
    } catch (error) {
      setIsAuthenticated(false);
    } finally {
      setIsCheckingAuth(false);
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });

      const data = await res.json();

      if (res.ok && data.authenticated) {
        setIsAuthenticated(true);
        setPassword("");
      } else {
        alert(data.message || "Incorrect password!");
      }
    } catch (error) {
      alert("Login failed. Please try again.");
    } finally {
      setLoginLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", {
        method: "POST",
      });
      setIsAuthenticated(false);
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  const loadCycle = async () => {
    const res = await fetch("/api/cycle");
    const data = await res.json();
    if (data && data.id) {
      setCycle(data);
    } else {
      setShowCycleSetup(true);
    }
  };

  const startNewCycle = async () => {
    const today = new Date();
    const res = await fetch("/api/cycle", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ startDate: today.toISOString() }),
    });

    if (res.ok) {
      const data = await res.json();
      setCycle(data);
      setShowCycleSetup(false);
    }
  };

  const loadParticipants = async () => {
    const res = await fetch("/api/participants");
    const data = await res.json();
    setParticipants(data);
  };

  const loadEntries = async (day, cycleId) => {
    const res = await fetch(`/api/entries?cycleId=${cycleId}`);
    const data = await res.json();

    const entriesMap = {};
    data.forEach((entry) => {
      if (entry.day === day) {
        entriesMap[entry.participantId] = entry.status;
      }
    });
    setEntries(entriesMap);
  };

  const addParticipant = async () => {
    if (!newParticipantName.trim()) return;

    const res = await fetch("/api/participants", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: newParticipantName }),
    });

    if (res.ok) {
      setNewParticipantName("");
      setShowAddForm(false);
      loadParticipants();
    } else {
      const error = await res.json();
      alert(error.error);
    }
  };

  const updateStatus = (participantId, status) => {
    setEntries((prev) => ({ ...prev, [participantId]: status }));
  };

  const saveAllEntries = async () => {
    if (!cycle || !cycleInfo) return;

    setLoading(true);
    setSaveMessage("");

    try {
      for (const participantId of Object.keys(entries)) {
        await fetch("/api/entries", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            participantId: parseInt(participantId),
            day: cycleInfo.day,
            cycleId: cycle.id,
            status: entries[participantId],
          }),
        });
      }
      setSaveMessage("✅ All entries saved successfully!");
      setTimeout(() => setSaveMessage(""), 3000);
    } catch (error) {
      setSaveMessage("❌ Error saving entries");
    } finally {
      setLoading(false);
    }
  };

  // Show loading while checking auth
  if (isCheckingAuth) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white flex items-center justify-center">
        <div className="text-2xl text-blue-600">Checking authentication...</div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle className="text-2xl text-center text-blue-700">
              🔐 Admin Login
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleLogin} className="space-y-4">
              <Input
                type="password"
                placeholder="Enter admin password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="text-lg"
                disabled={loginLoading}
              />
              <Button type="submit" className="w-full" disabled={loginLoading}>
                {loginLoading ? "Logging in..." : "Login"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (showCycleSetup) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle className="text-2xl text-center text-blue-700">
              📅 Setup Cycle
            </CardTitle>
          </CardHeader>
          <CardContent className="text-center space-y-4">
            <p className="text-gray-600">
              No active cycle found. Start a new 30-day cycle?
            </p>
            <p className="text-sm text-gray-500">
              Day 1 will start from today.
            </p>
            <Button
              onClick={startNewCycle}
              className="w-full flex items-center justify-center gap-2"
            >
              <Calendar size={16} />
              Start New Cycle
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!cycleInfo) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white flex items-center justify-center">
        <div className="text-2xl text-blue-600">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <div className="flex justify-between items-center flex-wrap gap-4">
            <div>
              <h1 className="text-3xl font-bold text-blue-700">
                📝 Admin Panel
              </h1>
              <p className="text-gray-600 mt-1">{cycleInfo.displayDate}</p>
              <div className="flex items-center gap-3 mt-2">
                <p className="text-sm text-blue-600 font-semibold">
                  Day {cycleInfo.day} of 30
                </p>
                <span className="text-gray-400">•</span>
                <p className="text-sm text-gray-500">
                  Started: {cycleInfo.displayStartDate}
                </p>
              </div>
              {cycleInfo.canStartNewCycle && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={startNewCycle}
                  className="mt-3"
                >
                  🔄 Start New Cycle (30 days completed)
                </Button>
              )}
            </div>
            <Button
              variant="outline"
              onClick={handleLogout}
              className="flex items-center gap-2"
            >
              <LogOut size={16} />
              Logout
            </Button>
          </div>
        </div>

        {/* Add Participant */}
        <Card className="mb-6">
          <CardHeader>
            <div className="flex justify-between items-center">
              <CardTitle className="text-blue-700">Participants</CardTitle>
              <Button
                onClick={() => setShowAddForm(!showAddForm)}
                size="sm"
                className="flex items-center gap-2"
              >
                <Plus size={16} />
                Add Participant
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {showAddForm && (
              <div className="flex gap-2 mb-4">
                <Input
                  placeholder="Participant name"
                  value={newParticipantName}
                  onChange={(e) => setNewParticipantName(e.target.value)}
                  onKeyPress={(e) => e.key === "Enter" && addParticipant()}
                />
                <Button onClick={addParticipant}>Add</Button>
                <Button variant="outline" onClick={() => setShowAddForm(false)}>
                  Cancel
                </Button>
              </div>
            )}

            {participants.length === 0 ? (
              <p className="text-gray-500 text-center py-4">
                No participants yet. Add one to get started!
              </p>
            ) : (
              <div className="space-y-3">
                {participants.map((participant) => (
                  <div
                    key={participant.id}
                    className="bg-blue-50 rounded-lg p-4"
                  >
                    <div className="flex justify-between items-center flex-wrap gap-3">
                      <span className="font-semibold text-blue-900">
                        {participant.name}
                      </span>
                      <div className="flex gap-2 flex-wrap">
                        <Button
                          size="sm"
                          variant={
                            entries[participant.id] === "Replied"
                              ? "default"
                              : "outline"
                          }
                          onClick={() =>
                            updateStatus(participant.id, "Replied")
                          }
                        >
                          ✅ Replied
                        </Button>
                        <Button
                          size="sm"
                          variant={
                            entries[participant.id] === "NoReply"
                              ? "destructive"
                              : "outline"
                          }
                          onClick={() =>
                            updateStatus(participant.id, "NoReply")
                          }
                        >
                          ❌ No Reply
                        </Button>
                        <Button
                          size="sm"
                          variant={
                            entries[participant.id] === "BestAnswer"
                              ? "default"
                              : "outline"
                          }
                          onClick={() =>
                            updateStatus(participant.id, "BestAnswer")
                          }
                          className={
                            entries[participant.id] === "BestAnswer"
                              ? "bg-yellow-500 hover:bg-yellow-600"
                              : ""
                          }
                        >
                          ⭐ Best Answer
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Save Button */}
        {participants.length > 0 && (
          <div className="flex flex-col items-center gap-3">
            <Button
              onClick={saveAllEntries}
              disabled={loading}
              size="lg"
              className="w-full max-w-md flex items-center justify-center gap-2"
            >
              <Save size={20} />
              {loading ? "Saving..." : "Save All Entries"}
            </Button>
            {saveMessage && (
              <p
                className={`text-sm font-semibold ${
                  saveMessage.includes("✅") ? "text-green-600" : "text-red-600"
                }`}
              >
                {saveMessage}
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
