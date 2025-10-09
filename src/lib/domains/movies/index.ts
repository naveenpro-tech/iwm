/**
 * Movies Domain - Public API
 * 
 * This file exports everything from the Movies domain.
 * Other parts of the app should import from here, not from individual files.
 * 
 * WHY THIS EXISTS (ELI5):
 * Think of this as the front door of a house.
 * Instead of climbing through windows (importing from random files),
 * everyone uses the front door (this index file).
 * 
 * This makes it easy to:
 * - See what's available in the Movies domain
 * - Change internal structure without breaking other code
 * - Extract this domain into a microservice later
 */

// Export types
export * from './movies.types'

// Export service
export { MoviesService, getMoviesService } from './movies.service'

// Export repository (usually not needed outside the domain, but available if needed)
export { MoviesRepository } from './movies.repository'

/**
 * USAGE EXAMPLES:
 * 
 * // In an API route:
 * import { getMoviesService } from '@/lib/domains/movies'
 * 
 * export async function GET(req: Request) {
 *   const moviesService = getMoviesService()
 *   const result = await moviesService.listMovies({ page: 1, limit: 20 })
 *   
 *   if (!result.success) {
 *     return Response.json({ error: result.error }, { status: 400 })
 *   }
 *   
 *   return Response.json(result.data)
 * }
 * 
 * // In a component:
 * import type { Movie } from '@/lib/domains/movies'
 * 
 * interface MovieCardProps {
 *   movie: Movie
 * }
 * 
 * export function MovieCard({ movie }: MovieCardProps) {
 *   return <div>{movie.title}</div>
 * }
 */

