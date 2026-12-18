import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

// PATCH /api/stories/[storyId] - Revelar votos ou finalizar estimativa
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ storyId: string }> }
) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Não autenticado' }, { status: 401 })
    }

    const { storyId } = await params
    const body = await request.json()
    const { isRevealed, finalEstimate } = body

    // Buscar história e verificar permissão
    const story = await prisma.story.findUnique({
      where: { id: storyId },
      include: {
        room: true,
      },
    })

    if (!story) {
      return NextResponse.json(
        { error: 'História não encontrada' },
        { status: 404 }
      )
    }

    if (story.room.createdById !== session.user.id) {
      return NextResponse.json(
        { error: 'Apenas o criador pode modificar a história' },
        { status: 403 }
      )
    }

    // Atualizar história
    const updatedStory = await prisma.story.update({
      where: { id: storyId },
      data: {
        ...(typeof isRevealed === 'boolean' && { isRevealed }),
        ...(finalEstimate !== undefined && { finalEstimate }),
      },
      include: {
        votes: true,
      },
    })

    return NextResponse.json({
      message: 'História atualizada com sucesso',
      story: updatedStory,
    })
  } catch (error) {
    console.error('Erro ao atualizar história:', error)
    return NextResponse.json(
      { error: 'Erro ao atualizar história' },
      { status: 500 }
    )
  }
}
