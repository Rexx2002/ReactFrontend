import { NextRequest, NextResponse } from 'next/server'
import { addMockReview, getMockReviews } from '../shared/mockReviews'

const BACKEND_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8001'

export async function GET(request: NextRequest) {
  try {
    const response = await fetch(`${BACKEND_URL}/api/reviews`, {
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
    console.error('Error fetching reviews:', error)
    // Return fallback data + mock reviews if backend is not available
    const fallbackReviews = [
      {
        id: 1,
        user_name: "Carlos Gamer",
        game_title: "Minecraft",
        game_id: 1,
        rating: 5,
        comment: "Un juego absolutamente increíble. La creatividad no tiene límites en este mundo de bloques.",
        created_at: "2024-01-15T10:30:00Z"
      },
      {
        id: 2,
        user_name: "Ana Rodriguez",
        game_title: "Red Dead Redemption 2",
        game_id: 2,
        rating: 5,
        comment: "Una obra maestra del entretenimiento. La narrativa y los gráficos son impresionantes.",
        created_at: "2024-01-14T14:22:00Z"
      },
      {
        id: 3,
        user_name: "Miguel Torres",
        game_title: "The Witcher 3: Wild Hunt",
        game_id: 3,
        rating: 5,
        comment: "El mejor RPG que he jugado. Las decisiones realmente importan y el mundo está lleno de vida.",
        created_at: "2024-01-13T09:15:00Z"
      },
      {
        id: 4,
        user_name: "Laura Mendez",
        game_title: "Grand Theft Auto V",
        game_id: 4,
        rating: 4,
        comment: "Muy divertido, especialmente el modo online. Gráficos excelentes y mucha libertad.",
        created_at: "2024-01-12T16:45:00Z"
      },
      {
        id: 5,
        user_name: "David Silva",
        game_title: "Fortnite",
        game_id: 5,
        rating: 4,
        comment: "Adictivo y gratuito. Me encanta la constante evolución del juego y los eventos especiales.",
        created_at: "2024-01-11T11:30:00Z"
      },
      {
        id: 6,
        user_name: "Sofia Martinez",
        game_title: "Among Us",
        game_id: 6,
        rating: 4,
        comment: "Perfecto para jugar con amigos. Simple pero muy entretenido.",
        created_at: "2024-01-10T19:20:00Z"
      },
      {
        id: 7,
        user_name: "Roberto Kim",
        game_title: "Call of Duty: Warzone",
        game_id: 7,
        rating: 4,
        comment: "Muy competitivo y emocionante. Los gráficos son impresionantes.",
        created_at: "2024-01-09T13:10:00Z"
      },
      {
        id: 8,
        user_name: "Elena Vargas",
        game_title: "Cyberpunk 2077",
        game_id: 8,
        rating: 4,
        comment: "Después de las actualizaciones está mucho mejor. El mundo es fascinante.",
        created_at: "2024-01-08T15:55:00Z"
      }
    ]
    
    // Combinar reseñas fallback con las creadas durante la sesión
    const allReviews = [...fallbackReviews, ...getMockReviews()]
    return NextResponse.json(allReviews)
  }
}

export async function POST(request: NextRequest) {
  let body;
  
  try {
    body = await request.json()
  } catch (parseError) {
    return NextResponse.json(
      { error: 'Error al procesar los datos de la reseña' },
      { status: 400 }
    )
  }

  try {
    const response = await fetch(`${BACKEND_URL}/api/reviews`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'Authorization': request.headers.get('Authorization') || '',
      },
      body: JSON.stringify(body),
    })

    if (!response.ok) {
      throw new Error(`Backend responded with status: ${response.status}`)
    }

    const data = await response.json()
    return NextResponse.json(data)
  } catch (error) {
    console.error('Error creating review:', error)
    
    // Si el backend no está disponible, simular creación exitosa y guardar en localStorage
    const authHeader = request.headers.get('Authorization')
    if (authHeader && authHeader.startsWith('Bearer mock_token_')) {
      // Crear reseña simulada
      const newReview = {
        id: Math.floor(Math.random() * 1000000),
        user_name: body.user_name || 'Usuario Demo',
        game_title: getGameTitleById(body.game_id),
        game_id: parseInt(body.game_id),
        rating: body.rating,
        comment: body.comment,
        created_at: new Date().toISOString()
      }
      
      // Guardar en el almacén compartido
      addMockReview(newReview)
      
      return NextResponse.json({
        success: true,
        message: 'Reseña creada exitosamente',
        review: newReview
      })
    } else {
      return NextResponse.json(
        { error: 'Token de autenticación requerido' },
        { status: 401 }
      )
    }
  }
}

// Función auxiliar para obtener el título del juego por ID
function getGameTitleById(gameId: string | number): string {
  const gameMap: { [key: string]: string } = {
    '1': 'Minecraft',
    '2': 'Red Dead Redemption 2',
    '3': 'The Witcher 3: Wild Hunt',
    '4': 'Grand Theft Auto V',
    '5': 'Fortnite',
    '6': 'Among Us',
    '7': 'Call of Duty: Warzone',
    '8': 'Cyberpunk 2077',
    '9': 'Fall Guys',
    '10': 'Assassin\'s Creed Valhalla',
    '11': 'Rocket League',
    '12': 'Valorant',
    '13': 'Apex Legends',
    '14': 'Overwatch 2'
  }
  return gameMap[gameId.toString()] || 'Juego Desconocido'
}
