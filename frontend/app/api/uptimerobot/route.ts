import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET() {
  const apiKey = process.env.UPTIMEROBOT_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { configured: false, error: "UptimeRobot API key is not configured." },
      { status: 503, headers: { "Cache-Control": "no-store" } }
    );
  }

  try {
    const body = new URLSearchParams({
      api_key: apiKey,
      format: "json",
      logs: "1",
      logs_limit: "20",
      response_times: "1",
      response_times_average: "30",
      response_times_limit: "48",
      custom_uptime_ratios: "1-7-30",
      all_time_uptime_ratio: "1",
      limit: "50",
      offset: "0",
    });

    const upstream = await fetch("https://api.uptimerobot.com/v2/getMonitors", {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        "Cache-Control": "no-cache",
      },
      body,
      cache: "no-store",
      signal: AbortSignal.timeout(12000),
    });

    if (!upstream.ok) {
      return NextResponse.json(
        { configured: true, error: "UptimeRobot could not be reached.", upstreamStatus: upstream.status },
        { status: 502, headers: { "Cache-Control": "no-store" } }
      );
    }

    const data = await upstream.json();
    if (data.stat !== "ok") {
      return NextResponse.json(
        { configured: true, error: data.error?.message || "UptimeRobot rejected the API request." },
        { status: 502, headers: { "Cache-Control": "no-store" } }
      );
    }

    return NextResponse.json(
      {
        configured: true,
        fetchedAt: new Date().toISOString(),
        pagination: data.pagination,
        monitors: (data.monitors || []).map((monitor: any) => ({
          id: String(monitor.id),
          name: monitor.friendly_name,
          url: monitor.url,
          type: Number(monitor.type),
          interval: Number(monitor.interval || 0),
          status: Number(monitor.status),
          uptime: (monitor.custom_uptime_ratio ?? monitor.custom_uptime_ratios) == null ? null : String(monitor.custom_uptime_ratio ?? monitor.custom_uptime_ratios),
          allTimeUptime: monitor.all_time_uptime_ratio || null,
          averageResponseTime: monitor.average_response_time == null ? null : Number(monitor.average_response_time),
          responseTimes: (monitor.response_times || []).map((point: any) => ({
            at: Number(point.datetime) * 1000,
            value: Number(point.value),
          })),
          logs: (monitor.logs || []).map((log: any) => ({
            at: Number(log.datetime) * 1000,
            type: Number(log.type),
            duration: Number(log.duration || 0),
            reason: log.reason || "",
          })),
        })),
      },
      { headers: { "Cache-Control": "no-store, max-age=0" } }
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown upstream error";
    return NextResponse.json(
      { configured: true, error: message.includes("abort") ? "UptimeRobot request timed out." : "Unable to load UptimeRobot data." },
      { status: 502, headers: { "Cache-Control": "no-store" } }
    );
  }
}
