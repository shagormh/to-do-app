import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { ResultSetHeader } from 'mysql2';

export async function PUT(request: Request, { params }: { params: { id: string } }) {
  try {
    const id = params.id;
    const { task, is_completed } = await request.json();

    if (task === undefined && is_completed === undefined) {
      return NextResponse.json({ error: 'No fields to update' }, { status: 400 });
    }

    let query = 'UPDATE todos SET ';
    const values = [];

    if (task !== undefined) {
      query += 'task = ?';
      values.push(task);
    }

    if (is_completed !== undefined) {
      if (values.length > 0) query += ', ';
      query += 'is_completed = ?';
      values.push(is_completed ? 1 : 0);
    }

    query += ' WHERE id = ?';
    values.push(id);

    const [result] = await pool.query<ResultSetHeader>(query, values);

    if (result.affectedRows === 0) {
      return NextResponse.json({ error: 'Todo not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error updating todo:', error);
    return NextResponse.json({ error: 'Failed to update todo' }, { status: 500 });
  }
}

export async function DELETE(request: Request, { params }: { params: { id: string } }) {
  try {
    const id = params.id;
    const [result] = await pool.query<ResultSetHeader>('DELETE FROM todos WHERE id = ?', [id]);

    if (result.affectedRows === 0) {
      return NextResponse.json({ error: 'Todo not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting todo:', error);
    return NextResponse.json({ error: 'Failed to delete todo' }, { status: 500 });
  }
}
