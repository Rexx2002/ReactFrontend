import { NextRequest, NextResponse } from 'next/server'
import { getMockReviewsByUser, getMockReviews } from '../../shared/mockReviews'

const BACKEND_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8001'

export async function GET(request: NextRequest) {
  try {
    const response = await fetch(`${BACKEND_URL}/api/user/reviews`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'Authorization': request.headers.get('Authorization') || '',
      },
    })

    if (!response.ok) {
      throw new Error(`Backend responded with status: ${response.status}`)
    }

    const data = await response.json()
    return NextResponse.json(data)
  } catch (error) {
    console.error('Error fetching user reviews:', error)
    
    // Si el backend no está disponible, devolver reseñas mock del usuario actual
    const authHeader = request.headers.get('Authorization')
    if (authHeader && authHeader.startsWith('Bearer mock_token_')) {
      // Obtener reseñas del usuario demo
      const userReviews = getMockReviewsByUser('Usuario Demo')
      return NextResponse.json({ data: userReviews })
    } else {
      return NextResponse.json({ data: [] })
    }
  }
}
