import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import bcrypt from 'bcrypt'

// GET /api/rooms - Listar salas do usuário autenticado
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Não autenticado' }, { status: 401 })
    }

    const rooms = await prisma.room.findMany({
      where: {
        createdById: session.user.id,
      },
      include: {
        _count: {
          select: {
            stories: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    })

    return NextResponse.json({ rooms })
  } catch (error) {
    console.error('Erro ao listar salas:', error)
    return NextResponse.json(
      { error: 'Erro ao listar salas' },
      { status: 500 }
    )
  }
}

// POST /api/rooms - Criar nova sala
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Não autenticado' }, { status: 401 })
    }

    const body = await request.json()
    const { name, password } = body

    // Validações
    if (!name || !password) {
      return NextResponse.json(
        { error: 'Nome e senha são obrigatórios' },
        { status: 400 }
      )
    }

    if (password.length < 4) {
      return NextResponse.json(
        { error: 'A senha deve ter no mínimo 4 caracteres' },
        { status: 400 }
      )
    }

    // Hash da senha
    const hashedPassword = await bcrypt.hash(password, 10)

    // Criar sala
    const room = await prisma.room.create({
      data: {
        name: name.trim(),
        password: hashedPassword,
        createdById: session.user.id,
        isActive: true,
      },
    })

    return NextResponse.json(
      {
        message: 'Sala criada com sucesso',
        room: {
          id: room.id,
          name: room.name,
          isActive: room.isActive,
          createdAt: room.createdAt,
        },
      },
      { status: 201 }
    )
  } catch (error) {
    console.error('Erro ao criar sala:', error)
    return NextResponse.json({ error: 'Erro ao criar sala' }, { status: 500 })
  }
}
