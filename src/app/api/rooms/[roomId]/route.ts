import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

// GET /api/rooms/[roomId] - Obter detalhes da sala
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ roomId: string }> }
) {
  try {
    const { roomId } = await params

    const room = await prisma.room.findUnique({
      where: { id: roomId },
      include: {
        createdBy: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        stories: {
          orderBy: {
            createdAt: 'desc',
          },
          include: {
            votes: true,
          },
        },
      },
    })

    if (!room) {
      return NextResponse.json({ error: 'Sala não encontrada' }, { status: 404 })
    }

    // Remover senha da resposta
    const { password, ...roomWithoutPassword } = room

    return NextResponse.json({ room: roomWithoutPassword })
  } catch (error) {
    console.error('Erro ao buscar sala:', error)
    return NextResponse.json({ error: 'Erro ao buscar sala' }, { status: 500 })
  }
}

// PUT /api/rooms/[roomId] - Atualizar sala
export async function PUT(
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
    const { name, isActive } = body

    // Verificar se o usuário é o criador da sala
    const existingRoom = await prisma.room.findUnique({
      where: { id: roomId },
    })

    if (!existingRoom) {
      return NextResponse.json({ error: 'Sala não encontrada' }, { status: 404 })
    }

    if (existingRoom.createdById !== session.user.id) {
      return NextResponse.json(
        { error: 'Você não tem permissão para editar esta sala' },
        { status: 403 }
      )
    }

    // Atualizar sala
    const room = await prisma.room.update({
      where: { id: roomId },
      data: {
        ...(name && { name: name.trim() }),
        ...(typeof isActive === 'boolean' && { isActive }),
      },
    })

    return NextResponse.json({
      message: 'Sala atualizada com sucesso',
      room: {
        id: room.id,
        name: room.name,
        isActive: room.isActive,
      },
    })
  } catch (error) {
    console.error('Erro ao atualizar sala:', error)
    return NextResponse.json(
      { error: 'Erro ao atualizar sala' },
      { status: 500 }
    )
  }
}

// DELETE /api/rooms/[roomId] - Excluir sala
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ roomId: string }> }
) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Não autenticado' }, { status: 401 })
    }

    const { roomId } = await params

    // Verificar se o usuário é o criador da sala
    const existingRoom = await prisma.room.findUnique({
      where: { id: roomId },
    })

    if (!existingRoom) {
      return NextResponse.json({ error: 'Sala não encontrada' }, { status: 404 })
    }

    if (existingRoom.createdById !== session.user.id) {
      return NextResponse.json(
        { error: 'Você não tem permissão para excluir esta sala' },
        { status: 403 }
      )
    }

    // Excluir sala (cascade delete vai remover histórias e votos)
    await prisma.room.delete({
      where: { id: roomId },
    })

    return NextResponse.json({ message: 'Sala excluída com sucesso' })
  } catch (error) {
    console.error('Erro ao excluir sala:', error)
    return NextResponse.json({ error: 'Erro ao excluir sala' }, { status: 500 })
  }
}
