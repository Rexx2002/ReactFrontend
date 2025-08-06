import { NextRequest, NextResponse } from 'next/server'
import { deleteMockReview } from '../../shared/mockReviews'

const BACKEND_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8001'

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const response = await fetch(`${BACKEND_URL}/api/reviews/${params.id}`, {
      method: 'DELETE',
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
    console.error('Error deleting review:', error)
    
    // Si el backend no está disponible, intentar eliminar de las reseñas mock
    const authHeader = request.headers.get('Authorization')
    if (authHeader && authHeader.startsWith('Bearer mock_token_')) {
      const deleted = deleteMockReview(parseInt(params.id))
      if (deleted) {
        return NextResponse.json({
          success: true,
          message: 'Reseña eliminada exitosamente'
        })
      } else {
        return NextResponse.json(
          { error: 'Reseña no encontrada' },
          { status: 404 }
        )
      }
    } else {
      return NextResponse.json(
        { error: 'Token de autenticación requerido' },
        { status: 401 }
      )
    }
  }
}
