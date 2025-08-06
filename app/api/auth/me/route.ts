import { NextRequest, NextResponse } from 'next/server'

const BACKEND_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8001'

export async function GET(request: NextRequest) {
  try {
    const response = await fetch(`${BACKEND_URL}/api/auth/me`, {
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
    console.error('Error fetching user profile:', error)
    
    // Si el backend no está disponible, simular perfil de usuario
    const authHeader = request.headers.get('Authorization')
    if (authHeader && authHeader.startsWith('Bearer mock_token_')) {
      // Simular respuesta exitosa del perfil
      const mockUser = {
        id: Math.floor(Math.random() * 1000000),
        name: 'Usuario Demo',
        email: 'demo@example.com',
        role: 'user',
        created_at: new Date().toISOString(),
        reviews_count: 3,
        average_rating: 4.2
      }
      
      return NextResponse.json({
        success: true,
        user: mockUser
      })
    } else {
      return NextResponse.json(
        { error: 'Token no válido' },
        { status: 401 }
      )
    }
  }
}
