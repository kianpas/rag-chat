import { NextResponse } from 'next/server'

const RAG_SERVER_URL = process.env.RAG_SERVER_URL || 'http://127.0.0.1:8000'

export async function GET() {
  try {
    // RAG 서버에서 문서 목록 조회
    const response = await fetch(`${RAG_SERVER_URL}/documents`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    })

    if (!response.ok) {
      // RAG 서버에 문서 목록 API가 없는 경우 빈 배열 반환
      if (response.status === 404) {
        return NextResponse.json({
          documents: [],
          message: 'RAG 서버에 문서 목록 API가 구현되지 않았습니다.'
        })
      }
      throw new Error(`RAG 서버 오류: ${response.status}`)
    }

    const data = await response.json()
    
    return NextResponse.json({
      documents: data.documents || data || [],
    })

  } catch (error) {
    console.error('문서 목록 조회 오류:', error)
    
    // 연결 오류 시 임시 데이터 반환 (개발용)
    const mockDocuments = [
      {
        id: '1',
        filename: '예시문서.pdf',
        uploadedAt: new Date().toISOString(),
        status: 'completed',
        size: 2048576,
      },
    ]

    return NextResponse.json({
      documents: mockDocuments,
      error: 'RAG 서버 연결 실패 - 임시 데이터를 표시합니다.',
    })
  }
}