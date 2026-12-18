import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// GET /api/rooms/[roomId]/votes - Listar votos (com query param storyId)
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ roomId: string }> }
) {
  try {
    await params // roomId não é usado neste endpoint
    const searchParams = request.nextUrl.searchParams
    const storyId = searchParams.get('storyId')

    if (!storyId) {
      return NextResponse.json(
        { error: 'storyId é obrigatório' },
        { status: 400 }
      )
    }

    const votes = await prisma.vote.findMany({
      where: {
        storyId,
      },
      orderBy: {
        createdAt: 'asc',
      },
    })

    return NextResponse.json({ votes })
  } catch (error) {
    console.error('Erro ao listar votos:', error)
    return NextResponse.json({ error: 'Erro ao listar votos' }, { status: 500 })
  }
}

// POST /api/rooms/[roomId]/votes - Registrar voto
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ roomId: string }> }
) {
  try {
    const { roomId } = await params
    const body = await request.json()
    const { storyId, participantName, value } = body

    // Validações
    if (!storyId || !participantName || !value) {
      return NextResponse.json(
        { error: 'storyId, participantName e value são obrigatórios' },
        { status: 400 }
      )
    }

    // Verificar se a história existe e está na sala correta
    const story = await prisma.story.findUnique({
      where: { id: storyId },
    })

    if (!story) {
      return NextResponse.json(
        { error: 'História não encontrada' },
        { status: 404 }
      )
    }

    if (story.roomId !== roomId) {
      return NextResponse.json(
        { error: 'História não pertence a esta sala' },
        { status: 400 }
      )
    }

    if (story.isRevealed) {
      return NextResponse.json(
        { error: 'Os votos já foram revelados para esta história' },
        { status: 400 }
      )
    }

    // Criar ou atualizar voto (upsert)
    const vote = await prisma.vote.upsert({
      where: {
        storyId_participantName: {
          storyId,
          participantName: participantName.trim(),
        },
      },
      update: {
        value,
      },
      create: {
        storyId,
        participantName: participantName.trim(),
        value,
      },
    })

    return NextResponse.json(
      {
        message: 'Voto registrado com sucesso',
        vote,
      },
      { status: 201 }
    )
  } catch (error) {
    console.error('Erro ao registrar voto:', error)
    return NextResponse.json(
      { error: 'Erro ao registrar voto' },
      { status: 500 }
    )
  }
}

// DELETE /api/rooms/[roomId]/votes - Resetar votação (limpar todos os votos de uma história)
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ roomId: string }> }
) {
  try {
    const { roomId } = await params
    const searchParams = request.nextUrl.searchParams
    const storyId = searchParams.get('storyId')

    if (!storyId) {
      return NextResponse.json(
        { error: 'storyId é obrigatório' },
        { status: 400 }
      )
    }

    // Verificar se a história existe e está na sala correta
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

    if (story.roomId !== roomId) {
      return NextResponse.json(
        { error: 'História não pertence a esta sala' },
        { status: 400 }
      )
    }

    // Deletar todos os votos da história e marcar como não revelada
    const deletedVotes = await prisma.vote.deleteMany({
      where: {
        storyId,
      },
    })

    // Marcar história como não revelada para permitir nova votação
    await prisma.story.update({
      where: { id: storyId },
      data: {
        isRevealed: false,
        finalEstimate: null, // Limpar estimativa final também
      },
    })

    return NextResponse.json({
      message: 'Votos resetados com sucesso',
      deletedCount: deletedVotes.count,
    })
  } catch (error) {
    console.error('Erro ao resetar votos:', error)
    return NextResponse.json(
      { error: 'Erro ao resetar votos' },
      { status: 500 }
    )
  }
}
