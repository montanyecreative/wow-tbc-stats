'use client';

import { useEffect, useState } from 'react';

interface CharacterData {
  name: string;
  level: number;
  race: { name: string };
  character_class: { name: string };
  realm: { name: string; slug: string };
  guild?: { name: string };
  experience?: number;
  achievement_points?: number;
}

export default function Home() {
  const [characterData, setCharacterData] = useState<CharacterData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchCharacter() {
      try {
        setLoading(true);
        setError(null);
        const response = await fetch('/api/character?name=lunardreams&realm=dreamscythe');
        
        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.error || 'Failed to fetch character data');
        }
        
        const data = await response.json();
        setCharacterData(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An unknown error occurred');
      } finally {
        setLoading(false);
      }
    }

    fetchCharacter();
  }, []);

  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-24 bg-gradient-to-br from-blue-900 via-purple-900 to-indigo-900">
      <div className="z-10 max-w-5xl w-full items-center justify-between">
        <h1 className="text-5xl font-bold text-center mb-12 text-white drop-shadow-lg">
          WoW TBC Classic Character Stats
        </h1>
        
        {loading && (
          <div className="flex flex-col items-center justify-center p-12 bg-white/10 backdrop-blur-md rounded-lg border border-white/20">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mb-4"></div>
            <p className="text-white text-lg">Loading character data...</p>
          </div>
        )}

        {error && (
          <div className="p-8 bg-red-500/20 backdrop-blur-md rounded-lg border border-red-500/50">
            <h2 className="text-2xl font-bold text-red-200 mb-4">Error</h2>
            <p className="text-red-100">{error}</p>
            {error.includes('credentials') && (
              <div className="mt-4 p-4 bg-black/30 rounded text-sm text-white">
                <p className="font-semibold mb-2">To use the Blizzard API, you need to:</p>
                <ol className="list-decimal list-inside space-y-1">
                  <li>Create a Blizzard API application at <a href="https://develop.battle.net/access/clients" className="text-blue-300 underline" target="_blank" rel="noopener noreferrer">develop.battle.net</a></li>
                  <li>Add your Client ID and Client Secret to a <code className="bg-black/50 px-1 rounded">.env.local</code> file:</li>
                </ol>
                <pre className="mt-2 p-2 bg-black/50 rounded text-xs overflow-x-auto">
{`BLIZZARD_CLIENT_ID=your_client_id
BLIZZARD_CLIENT_SECRET=your_client_secret`}
                </pre>
              </div>
            )}
          </div>
        )}

        {characterData && !loading && !error && (
          <div className="bg-white/10 backdrop-blur-md rounded-lg border border-white/20 p-8 shadow-2xl">
            <div className="text-center mb-6">
              <h2 className="text-4xl font-bold text-white mb-2">{characterData.name}</h2>
              {characterData.guild && (
                <p className="text-xl text-yellow-300">&lt;{characterData.guild.name}&gt;</p>
              )}
              <p className="text-lg text-gray-300 mt-2">{characterData.realm.name}</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
              <div className="bg-black/30 rounded-lg p-6 border border-white/10">
                <div className="text-sm text-gray-400 mb-1">Level</div>
                <div className="text-4xl font-bold text-yellow-400">{characterData.level}</div>
              </div>

              <div className="bg-black/30 rounded-lg p-6 border border-white/10">
                <div className="text-sm text-gray-400 mb-1">Class</div>
                <div className="text-3xl font-bold text-blue-400">{characterData.character_class.name}</div>
              </div>

              <div className="bg-black/30 rounded-lg p-6 border border-white/10">
                <div className="text-sm text-gray-400 mb-1">Race</div>
                <div className="text-3xl font-bold text-green-400">{characterData.race.name}</div>
              </div>

              {characterData.achievement_points !== undefined && (
                <div className="bg-black/30 rounded-lg p-6 border border-white/10">
                  <div className="text-sm text-gray-400 mb-1">Achievement Points</div>
                  <div className="text-3xl font-bold text-purple-400">{characterData.achievement_points.toLocaleString()}</div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
