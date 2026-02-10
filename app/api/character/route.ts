import { NextResponse } from 'next/server';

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

interface BlizzardTokenResponse {
  access_token: string;
  token_type: string;
  expires_in: number;
}

async function getBlizzardAccessToken(): Promise<string> {
  const clientId = process.env.BLIZZARD_CLIENT_ID;
  const clientSecret = process.env.BLIZZARD_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    throw new Error('Blizzard API credentials not configured. Please set BLIZZARD_CLIENT_ID and BLIZZARD_CLIENT_SECRET in your .env file.');
  }

  const response = await fetch('https://us.battle.net/oauth/token', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: new URLSearchParams({
      grant_type: 'client_credentials',
      client_id: clientId,
      client_secret: clientSecret,
    }),
  });

  if (!response.ok) {
    throw new Error(`Failed to get access token: ${response.statusText}`);
  }

  const data: BlizzardTokenResponse = await response.json();
  return data.access_token;
}

async function fetchCharacterData(characterName: string, realmSlug: string): Promise<CharacterData> {
  const accessToken = await getBlizzardAccessToken();
  
  // Normalize realm slug (lowercase, replace spaces with hyphens)
  const normalizedRealm = realmSlug.toLowerCase().replace(/\s+/g, '-');
  const normalizedCharacter = characterName.toLowerCase();

  // Fetch character profile summary
  // For Classic/TBC, we use the profile-classic-us namespace
  const profileUrl = `https://us.api.blizzard.com/profile/wow/character/${normalizedRealm}/${normalizedCharacter}`;
  const response = await fetch(`${profileUrl}?namespace=profile-classic-us&locale=en_US`, {
    headers: {
      'Authorization': `Bearer ${accessToken}`,
    },
  });

  if (!response.ok) {
    if (response.status === 404) {
      throw new Error(`Character "${characterName}" not found on realm "${realmSlug}". Please check the character name and realm.`);
    }
    throw new Error(`Failed to fetch character data: ${response.statusText}`);
  }

  const data: CharacterData = await response.json();
  return data;
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const characterName = searchParams.get('name') || 'lunardreams';
    const realmSlug = searchParams.get('realm') || 'dreamscythe';

    const characterData = await fetchCharacterData(characterName, realmSlug);
    
    return NextResponse.json(characterData);
  } catch (error) {
    console.error('Error fetching character data:', error);
    return NextResponse.json(
      { 
        error: error instanceof Error ? error.message : 'Failed to fetch character data',
        details: error instanceof Error ? error.stack : undefined
      },
      { status: 500 }
    );
  }
}
