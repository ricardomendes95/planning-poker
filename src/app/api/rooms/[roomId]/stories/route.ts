import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

// GET /api/rooms/[roomId]/stories - Listar histórias da sala
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ roomId: string }> }
) {
  try {
    const { roomId } = await params

    const stories = await prisma.story.findMany({
      where: {
        roomId,
      },
      include: {
        votes: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    })

    return NextResponse.json({ stories })
  } catch (error) {
    console.error('Erro ao listar histórias:', error)
    return NextResponse.json(
      { error: 'Erro ao listar histórias' },
      { status: 500 }
    )
  }
}

// POST /api/rooms/[roomId]/stories - Criar nova história
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ roomId: string }> }
) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Não autenticado' }, { status: 401 })
    }

    const { roomId } = await params
    const body = await request.json()
    const { title, description } = body

    // Validações
    if (!title || !title.trim()) {
      return NextResponse.json(
        { error: 'Título é obrigatório' },
        { status: 400 }
      )
    }

    // Verificar se a sala existe e se o usuário é o criador
    const room = await prisma.room.findUnique({
      where: { id: roomId },
    })

    if (!room) {
      return NextResponse.json({ error: 'Sala não encontrada' }, { status: 404 })
    }

    if (room.createdById !== session.user.id) {
      return NextResponse.json(
        { error: 'Apenas o criador pode adicionar histórias' },
        { status: 403 }
      )
    }

    // Criar história
    const story = await prisma.story.create({
      data: {
        roomId,
        title: title.trim(),
        description: description?.trim() || null,
        isRevealed: false,
      },
      include: {
        votes: true,
      },
    })

    return NextResponse.json(
      {
        message: 'História criada com sucesso',
        story,
      },
      { status: 201 }
    )
  } catch (error) {
    console.error('Erro ao criar história:', error)
    return NextResponse.json(
      { error: 'Erro ao criar história' },
      { status: 500 }
    )
  }
}
