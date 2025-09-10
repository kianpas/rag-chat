import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const { query, conversation_id } = await request.json();

    if (!query) {
      return NextResponse.json(
        { error: "질문을 입력해주세요." },
        { status: 400 }
      );
    }

    // FastAPI 서버로 요청 보내기
    const fastApiResponse = await fetch(
      "http://127.0.0.1:8000/api/v1/chat/ask",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          question: query, // 프론트엔드의 query를 FastAPI의 question으로 매핑
          conversation_id: conversation_id || "default-conversation", // 기본값 설정
        }),
      }
    );

    // FastAPI 응답 확인
    if (!fastApiResponse.ok) {
      throw new Error(`FastAPI 서버 오류: ${fastApiResponse.status}`);
    }

    const fastApiData = await fastApiResponse.json();

    // FastAPI 응답을 프론트엔드에 전달
    return NextResponse.json({
      response: fastApiData.answer || fastApiData.response, // FastAPI 응답 구조에 맞게 조정
      conversation_id: fastApiData.conversation_id,
      // 기타 FastAPI에서 반환하는 데이터들
    });
  } catch (error) {
    console.error("RAG API 오류:", error);
    return NextResponse.json(
      { error: "서버 오류가 발생했습니다." },
      { status: 500 }
    );
  }
}
