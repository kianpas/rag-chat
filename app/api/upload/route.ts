import { NextRequest, NextResponse } from 'next/server'

const RAG_SERVER_URL = process.env.RAG_SERVER_URL || 'http://127.0.0.1:8000'

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const files = formData.getAll('files') as File[]

    if (!files || files.length === 0) {
      return NextResponse.json(
        { error: '파일을 선택해주세요.' },
        { status: 400 }
      )
    }

    // 파일 검증
    for (const file of files) {
      if (file.type !== 'application/pdf') {
        return NextResponse.json(
          { error: 'PDF 파일만 업로드 가능합니다.' },
          { status: 400 }
        )
      }
      
      if (file.size > 10 * 1024 * 1024) { // 10MB 제한
        return NextResponse.json(
          { error: '파일 크기는 10MB를 초과할 수 없습니다.' },
          { status: 400 }
        )
      }
    }

    // RAG 서버로 파일 업로드 (한 번에 하나씩)
    const uploadResults = []
    
    for (const file of files) {
      try {
        // FastAPI는 multipart/form-data로 파일을 받음
        const ragFormData = new FormData()
        ragFormData.append('file', file)

        const ragResponse = await fetch(`${RAG_SERVER_URL}/api/v1/documents/upload`, {
          method: 'POST',
          body: ragFormData,
        })

        if (!ragResponse.ok) {
          const errorData = await ragResponse.json()
          throw new Error(errorData.detail || `업로드 실패: ${file.name}`)
        }

        const result = await ragResponse.json()
        uploadResults.push({
          filename: file.name,
          success: true,
          ...result
        })
      } catch (error) {
        uploadResults.push({
          filename: file.name,
          success: false,
          error: error instanceof Error ? error.message : '알 수 없는 오류'
        })
      }
    }

    const successCount = uploadResults.filter(r => r.success).length
    const failCount = uploadResults.length - successCount

    return NextResponse.json({
      success: successCount > 0,
      message: failCount === 0 
        ? `${successCount}개 파일이 성공적으로 업로드되었습니다.`
        : `${successCount}개 성공, ${failCount}개 실패`,
      results: uploadResults,
    })

  } catch (error) {
    console.error('파일 업로드 오류:', error)
    return NextResponse.json(
      { error: '파일 업로드 중 오류가 발생했습니다.' },
      { status: 500 }
    )
  }
}