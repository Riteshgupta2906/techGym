import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Trophy, Shield } from "lucide-react";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-50 flex items-center justify-center p-4">
      <div className="max-w-4xl w-full">
        <div className="text-center mb-12">
          <h1 className="text-5xl md:text-6xl font-bold text-blue-700 mb-4">
            🎯 Tech Discussion Tracker
          </h1>
          <p className="text-xl text-gray-600">
            Track daily participation, streaks, and scores
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <Card className="hover:shadow-xl transition-shadow duration-300 bg-gradient-to-br from-blue-50 to-white">
            <CardContent className="p-8">
              <div className="flex flex-col items-center text-center space-y-4">
                <Trophy className="w-16 h-16 text-yellow-500" />
                <h2 className="text-2xl font-bold text-blue-700">Scoreboard</h2>
                <p className="text-gray-600">
                  View live rankings, streaks, and participant stats
                </p>
                <Link href="/scoreboard" className="w-full">
                  <Button size="lg" className="w-full">
                    View Scoreboard
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>

          <Card className="hover:shadow-xl transition-shadow duration-300 bg-gradient-to-br from-blue-50 to-white">
            <CardContent className="p-8">
              <div className="flex flex-col items-center text-center space-y-4">
                <Shield className="w-16 h-16 text-blue-500" />
                <h2 className="text-2xl font-bold text-blue-700">
                  Admin Panel
                </h2>
                <p className="text-gray-600">
                  Manage participants and record daily entries
                </p>
                <Link href="/admin" className="w-full">
                  <Button size="lg" variant="outline" className="w-full">
                    Go to Admin
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>

        <Card className="mt-8 bg-white/80">
          <CardContent className="p-6">
            <h3 className="font-semibold text-blue-700 mb-3 text-center">
              📊 How it works
            </h3>
            <div className="grid md:grid-cols-3 gap-4 text-sm">
              <div className="text-center">
                <div className="text-2xl mb-2">📝</div>
                <p className="text-gray-700">
                  Daily entries for each participant
                </p>
              </div>
              <div className="text-center">
                <div className="text-2xl mb-2">🔥</div>
                <p className="text-gray-700">Track reply streaks and bonuses</p>
              </div>
              <div className="text-center">
                <div className="text-2xl mb-2">🏆</div>
                <p className="text-gray-700">Auto-calculated rankings</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
