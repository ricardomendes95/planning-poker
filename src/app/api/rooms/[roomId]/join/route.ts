import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import bcrypt from 'bcrypt'

// POST /api/rooms/[roomId]/join - Validar senha para entrar na sala
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ roomId: string }> }
) {
  try {
    const { roomId } = await params
    const body = await request.json()
    const { password, participantName } = body

    // Validações
    if (!password) {
      return NextResponse.json(
        { error: 'Senha é obrigatória' },
        { status: 400 }
      )
    }

    if (!participantName || !participantName.trim()) {
      return NextResponse.json(
        { error: 'Nome do participante é obrigatório' },
        { status: 400 }
      )
    }

    // Buscar sala
    const room = await prisma.room.findUnique({
      where: { id: roomId },
    })

    if (!room) {
      return NextResponse.json({ error: 'Sala não encontrada' }, { status: 404 })
    }

    if (!room.isActive) {
      return NextResponse.json(
        { error: 'Esta sala está inativa' },
        { status: 403 }
      )
    }

    // Verificar senha
    const isPasswordValid = await bcrypt.compare(password, room.password)

    if (!isPasswordValid) {
      return NextResponse.json({ error: 'Senha incorreta' }, { status: 401 })
    }

    // Senha válida
    return NextResponse.json({
      success: true,
      message: 'Acesso autorizado',
      room: {
        id: room.id,
        name: room.name,
      },
    })
  } catch (error) {
    console.error('Erro ao validar acesso:', error)
    return NextResponse.json(
      { error: 'Erro ao validar acesso' },
      { status: 500 }
    )
  }
}
