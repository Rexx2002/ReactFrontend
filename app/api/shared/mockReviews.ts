// Almacén en memoria para reseñas mock durante desarrollo
let mockReviews: any[] = []

export function addMockReview(review: any) {
  mockReviews.push(review)
}

export function getMockReviews() {
  return [...mockReviews]
}

export function getMockReviewsByUser(userName: string) {
  return mockReviews.filter(review => review.user_name === userName)
}

export function deleteMockReview(reviewId: number) {
  const index = mockReviews.findIndex(review => review.id === reviewId)
  if (index > -1) {
    mockReviews.splice(index, 1)
    return true
  }
  return false
}
