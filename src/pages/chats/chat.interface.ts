// export interface ChatResponse {
//   user_id: string;
//   title: string;
//   updated_on: string;
//   chat_id: string;
//   chat_conversations: ChatConversation[];
// }

// export interface ChatConversation {
//   message_id: string | null;
//   role: 'user';
//   isVisible: boolean;
//   loading: number;
//   parent_message_id: string | null;
//   data: {
//     content: string | null;
//     mod_user_query: string | null;
//     uploaded_files: any[];
//   };
//   // assistant_responses: AssistantResponse[];
// }

// export interface AssistantResponse {
//   response_number: number | null;
//   role: 'assistant';
//   isVisible: boolean;
//   child: string | null;
//   created_on: string | null;
//   data: {
//     content: string | null; //markdown
//     citations: any[] | []; // You can specify a more detailed interface if citations are expected to have structure
//     sql_query: string | null;
//     graph_type: string | null;
//     file_location: string | null;
//     graphjson?: {
//     data?: any;
//     layout?: any;
//   };
//   };
//   feedback: Feedback;
// }

// export interface Feedback {
//   feedback: number;
//   assessment: string | null;
//   feedback_description: string | null;
//   feedback_date: string;
// }
