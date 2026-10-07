export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

type EventStatus = "draft" | "published";
type GuestListVisibility = "host_only" | "verified_rsvp";
type ArtworkStatus = "none" | "generating" | "ready" | "failed";
type RsvpResponse = "yes" | "no";

export type Database = {
  public: {
    Tables: {
      events: {
        Row: {
          id: string;
          host_id: string;
          title: string;
          description: string;
          theme: string;
          child_name: string;
          child_age: number | null;
          starts_at: string;
          ends_at: string | null;
          timezone: string;
          venue_name: string;
          venue_address: string;
          plus_ones_per_rsvp: number;
          guest_list_visibility: GuestListVisibility;
          status: EventStatus;
          share_slug: string;
          artwork_status: ArtworkStatus;
          artwork_path: string | null;
          artwork_generations: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          host_id: string;
          title: string;
          description?: string;
          theme?: string;
          child_name: string;
          child_age?: number | null;
          starts_at: string;
          ends_at?: string | null;
          timezone?: string;
          venue_name?: string;
          venue_address?: string;
          plus_ones_per_rsvp?: number;
          guest_list_visibility?: GuestListVisibility;
          status?: EventStatus;
          share_slug: string;
          artwork_status?: ArtworkStatus;
          artwork_path?: string | null;
          artwork_generations?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          host_id?: string;
          title?: string;
          description?: string;
          theme?: string;
          child_name?: string;
          child_age?: number | null;
          starts_at?: string;
          ends_at?: string | null;
          timezone?: string;
          venue_name?: string;
          venue_address?: string;
          plus_ones_per_rsvp?: number;
          guest_list_visibility?: GuestListVisibility;
          status?: EventStatus;
          share_slug?: string;
          artwork_status?: ArtworkStatus;
          artwork_path?: string | null;
          artwork_generations?: number;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "events_host_id_fkey";
            columns: ["host_id"];
            isOneToOne: false;
            referencedRelation: "users";
            referencedColumns: ["id"];
          },
        ];
      };
      rsvps: {
        Row: {
          id: string;
          event_id: string;
          user_id: string | null;
          email: string | null;
          manage_token: string;
          parent_name: string;
          child_name: string;
          party_size: number;
          response: RsvpResponse;
          note: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          event_id: string;
          user_id?: string | null;
          email?: string | null;
          manage_token: string;
          parent_name: string;
          child_name: string;
          party_size?: number;
          response: RsvpResponse;
          note?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          event_id?: string;
          user_id?: string | null;
          email?: string | null;
          manage_token?: string;
          parent_name?: string;
          child_name?: string;
          party_size?: number;
          response?: RsvpResponse;
          note?: string;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "rsvps_event_id_fkey";
            columns: ["event_id"];
            isOneToOne: false;
            referencedRelation: "events";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "rsvps_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "users";
            referencedColumns: ["id"];
          },
        ];
      };
      rsvp_attendees: {
        Row: {
          id: string;
          rsvp_id: string;
          name: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          rsvp_id: string;
          name: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          rsvp_id?: string;
          name?: string;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "rsvp_attendees_rsvp_id_fkey";
            columns: ["rsvp_id"];
            isOneToOne: false;
            referencedRelation: "rsvps";
            referencedColumns: ["id"];
          },
        ];
      };
      event_cohosts: {
        Row: {
          id: string;
          event_id: string;
          email: string;
          user_id: string | null;
          invited_by: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          event_id: string;
          email: string;
          user_id?: string | null;
          invited_by: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          event_id?: string;
          email?: string;
          user_id?: string | null;
          invited_by?: string;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "event_cohosts_event_id_fkey";
            columns: ["event_id"];
            isOneToOne: false;
            referencedRelation: "events";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      is_event_host: { Args: { p_event_id: string }; Returns: boolean };
      is_event_primary_host: { Args: { p_event_id: string }; Returns: boolean };
      has_rsvp_for_event: { Args: { p_event_id: string }; Returns: boolean };
      can_view_guest_list: { Args: { p_event_id: string }; Returns: boolean };
    };
    Enums: {
      event_status: EventStatus;
      guest_list_visibility: GuestListVisibility;
      artwork_status: ArtworkStatus;
      rsvp_response: RsvpResponse;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

export type Event = Database["public"]["Tables"]["events"]["Row"];
export type Rsvp = Database["public"]["Tables"]["rsvps"]["Row"];
export type RsvpAttendee = Database["public"]["Tables"]["rsvp_attendees"]["Row"];
export type EventCohost = Database["public"]["Tables"]["event_cohosts"]["Row"];
