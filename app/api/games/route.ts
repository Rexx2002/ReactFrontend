import { NextRequest, NextResponse } from 'next/server'

const BACKEND_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8001'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const featured = searchParams.get('featured')
    
    const apiUrl = featured === 'true' 
      ? `${BACKEND_URL}/api/games/featured`
      : `${BACKEND_URL}/api/games`
    
    const response = await fetch(apiUrl, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
    })

    if (!response.ok) {
      throw new Error(`Backend responded with status: ${response.status}`)
    }

    const data = await response.json()
    return NextResponse.json(data)
  } catch (error) {
    console.error('Error fetching games:', error)
    
    const { searchParams } = new URL(request.url)
    const featured = searchParams.get('featured')
    
    // Return fallback data if backend is not available
    const fallbackGames = [
      {
        id: '1',
        title: 'Minecraft',
        description: 'Un juego de construcción y supervivencia en un mundo abierto.',
        genre: 'Sandbox',
        platform: 'PC, Mobile, Console',
        release_date: '2011-11-18',
        rating: 4.8,
        price: 26.95,
        image_url: '/games/minecraft.jpg',
        is_free: false,
        is_on_sale: false,
        is_featured: true,
        reviews_count: 8930
      },
      {
        id: '2',
        title: 'Red Dead Redemption 2',
        description: 'Una épica aventura del oeste en un mundo abierto.',
        genre: 'Action',
        platform: 'PC, PlayStation, Xbox',
        release_date: '2018-10-26',
        rating: 4.7,
        price: 59.99,
        image_url: '/games/rdr2.jpg',
        is_free: false,
        is_on_sale: true,
        is_featured: true,
        reviews_count: 12450
      },
      {
        id: '3',
        title: 'The Witcher 3: Wild Hunt',
        description: 'RPG de fantasía épica con decisiones que importan.',
        genre: 'RPG',
        platform: 'PC, PlayStation, Xbox, Switch',
        release_date: '2015-05-19',
        rating: 4.9,
        price: 39.99,
        image_url: '/games/witcher3.jpg',
        is_free: false,
        is_on_sale: false,
        is_featured: true,
        reviews_count: 15670
      },
      {
        id: '4',
        title: 'Grand Theft Auto V',
        description: 'Acción criminal en mundo abierto.',
        genre: 'Action',
        platform: 'PC, PlayStation, Xbox',
        release_date: '2013-09-17',
        rating: 4.6,
        price: 29.99,
        image_url: '/games/gta5.jpg',
        is_free: false,
        is_on_sale: true,
        is_featured: false,
        reviews_count: 18920
      },
      {
        id: '5',
        title: 'Fortnite',
        description: 'Battle royale gratuito con construcción.',
        genre: 'Battle Royale',
        platform: 'PC, Mobile, Console',
        release_date: '2017-07-25',
        rating: 4.3,
        price: 0,
        image_url: '/games/fortnite.jpg',
        is_free: true,
        is_on_sale: false,
        is_featured: true,
        reviews_count: 22340
      },
      {
        id: '6',
        title: 'Among Us',
        description: 'Juego multijugador de deducción social.',
        genre: 'Social Deduction',
        platform: 'PC, Mobile, Console',
        release_date: '2018-06-15',
        rating: 4.2,
        price: 4.99,
        image_url: '/games/among-us.jpg',
        is_free: false,
        is_on_sale: false,
        is_featured: false,
        reviews_count: 8760
      },
      {
        id: '7',
        title: 'Call of Duty: Warzone',
        description: 'Battle royale en el universo de Call of Duty.',
        genre: 'Battle Royale',
        platform: 'PC, PlayStation, Xbox',
        release_date: '2020-03-10',
        rating: 4.1,
        price: 0,
        image_url: '/games/cod-warzone.jpg',
        is_free: true,
        is_on_sale: false,
        is_featured: true,
        reviews_count: 13450
      },
      {
        id: '8',
        title: 'Cyberpunk 2077',
        description: 'RPG futurista de mundo abierto.',
        genre: 'RPG',
        platform: 'PC, PlayStation, Xbox',
        release_date: '2020-12-10',
        rating: 4.2,
        price: 59.99,
        image_url: '/games/cyberpunk2077.jpg',
        is_free: false,
        is_on_sale: true,
        is_featured: true,
        reviews_count: 9830
      },
      {
        id: '9',
        title: 'Fall Guys',
        description: 'Competencia multijugador divertida y caótica.',
        genre: 'Party',
        platform: 'PC, PlayStation, Xbox, Switch',
        release_date: '2020-08-04',
        rating: 4.0,
        price: 0,
        image_url: '/games/fall-guys.jpg',
        is_free: true,
        is_on_sale: false,
        is_featured: false,
        reviews_count: 6720
      },
      {
        id: '10',
        title: 'Assassin\'s Creed Valhalla',
        description: 'Aventura vikinga en mundo abierto.',
        genre: 'Action',
        platform: 'PC, PlayStation, Xbox',
        release_date: '2020-11-10',
        rating: 4.4,
        price: 59.99,
        image_url: '/games/ac-valhalla.jpg',
        is_free: false,
        is_on_sale: false,
        is_featured: false,
        reviews_count: 7890
      },
      {
        id: '11',
        title: 'Rocket League',
        description: 'Fútbol con autos propulsados por cohetes.',
        genre: 'Sports',
        platform: 'PC, PlayStation, Xbox, Switch',
        release_date: '2015-07-07',
        rating: 4.5,
        price: 0,
        image_url: '/games/rocket-league.jpg',
        is_free: true,
        is_on_sale: false,
        is_featured: true,
        reviews_count: 11230
      },
      {
        id: '12',
        title: 'Valorant',
        description: 'Shooter táctico competitivo 5v5.',
        genre: 'FPS',
        platform: 'PC',
        release_date: '2020-06-02',
        rating: 4.3,
        price: 0,
        image_url: '/games/valorant.jpg',
        is_free: true,
        is_on_sale: false,
        is_featured: true,
        reviews_count: 14560
      },
      {
        id: '13',
        title: 'Apex Legends',
        description: 'Battle royale con héroes únicos.',
        genre: 'Battle Royale',
        platform: 'PC, PlayStation, Xbox, Switch',
        release_date: '2019-02-04',
        rating: 4.4,
        price: 0,
        image_url: '/games/apex-legends.jpg',
        is_free: true,
        is_on_sale: false,
        is_featured: true,
        reviews_count: 16780
      },
      {
        id: '14',
        title: 'Overwatch 2',
        description: 'Shooter de héroes en equipo.',
        genre: 'FPS',
        platform: 'PC, PlayStation, Xbox, Switch',
        release_date: '2022-10-04',
        rating: 4.1,
        price: 0,
        image_url: '/games/overwatch2.jpg',
        is_free: true,
        is_on_sale: false,
        is_featured: false,
        reviews_count: 9120
      }
    ]
    
    if (featured === 'true') {
      const featuredGames = fallbackGames.filter(game => game.is_featured)
      return NextResponse.json(featuredGames)
    }
    
    return NextResponse.json(fallbackGames)
  }
}
