import { NextRequest, NextResponse } from 'next/server'

const BACKEND_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8001'

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json()
    
    const response = await fetch(`${BACKEND_URL}/api/auth/update-profile`, {
      method: 'PUT',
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
    console.error('Error updating profile:', error)
    
    // Si el backend no está disponible, simular actualización exitosa
    const authHeader = request.headers.get('Authorization')
    if (authHeader && authHeader.startsWith('Bearer mock_token_')) {
      try {
        const body = await request.json()
        
        // Simular perfil actualizado
        const updatedUser = {
          id: Math.floor(Math.random() * 1000000),
          name: body.name || 'Usuario Demo',
          email: body.email || 'demo@example.com',
          role: 'user',
          created_at: new Date().toISOString(),
          reviews_count: 3,
          average_rating: 4.2
        }
        
        return NextResponse.json({
          success: true,
          message: 'Perfil actualizado exitosamente',
          user: updatedUser
        })
      } catch (parseError) {
        return NextResponse.json(
          { error: 'Error al procesar los datos de actualización' },
          { status: 400 }
        )
      }
    } else {
      return NextResponse.json(
        { error: 'Token no válido' },
        { status: 401 }
      )
    }
  }
}
