using UnityEngine;

// 绯月回响统一 UI 美术绘制工具
// 负责边框、按钮及装饰效果
// 不处理任何游戏功能逻辑
public static class CrimsonUITheme
{
    public static readonly Color Background =
        new Color32(25, 24, 27, 255);

    public static readonly Color Panel =
        new Color32(36, 34, 38, 255);

    public static readonly Color Gold =
        new Color32(164, 138, 105, 255);

    public static readonly Color Ink =
        new Color32(216, 199, 165, 255);

    public static readonly Color Crimson =
        new Color32(87, 39, 46, 255);

    public static readonly Color Highlight =
        new Color32(192, 164, 123, 255);

    public static readonly Color Shadow =
        new Color32(24, 21, 23, 255);

    public static readonly Color Muted =
        new Color32(147, 141, 132, 255);


    // 绘制纯色区域
    public static void Fill(Rect rect, Color color)
    {
        if (rect.width <= 0 || rect.height <= 0)
            return;

        Color oldColor = GUI.color;

        GUI.color = color;

        GUI.DrawTexture(
            rect,
            Texture2D.whiteTexture
        );

        GUI.color = oldColor;
    }


    // 绘制具有金属层次的像素边框
    public static void DrawFrame(
        Rect rect,
        Color color
    )
    {
        float corner = Mathf.Min(
            6f,
            Mathf.Min(rect.width, rect.height) / 4f
        );

        Color dark = Color.Lerp(
            color,
            Color.black,
            0.55f
        );

        Color light = Color.Lerp(
            color,
            Color.white,
            0.16f
        );

        // 外部暗色轮廓
        DrawOutline(rect, Shadow, 1f, corner);

        // 主边框
        Rect main = Inset(rect, 1f);

        DrawOutline(
            main,
            color,
            2f,
            corner
        );

        // 内部第二层边框
        Rect inner = Inset(rect, 4f);

        DrawOutline(
            inner,
            dark,
            1f,
            Mathf.Max(2f, corner - 2f)
        );

        // 上边缘金属高光
        Fill(
            new Rect(
                rect.x + corner + 2,
                rect.y + 1,
                rect.width - corner * 2 - 4,
                1
            ),
            light
        );

        // 底部阴影
        Fill(
            new Rect(
                rect.x + corner,
                rect.yMax - 2,
                rect.width - corner * 2,
                1
            ),
            dark
        );

        // 四角装饰
        DrawCorner(rect.x + 2, rect.y + 2, light);

        DrawCorner(rect.xMax - 5, rect.y + 2, light);

        DrawCorner(rect.x + 2, rect.yMax - 5, light);

        DrawCorner(
            rect.xMax - 5,
            rect.yMax - 5,
            light
        );
    }


    // 绘制按钮背景及交互状态
    public static void DrawButton(
        Rect rect,
        bool available,
        bool hovered,
        bool pressed,
        bool accent
    )
    {
        Color background = Panel;

        if (!available)
        {
            background = new Color32(31, 30, 33, 255);
        }
        else if (pressed)
        {
            background = new Color32(64, 29, 34, 255);
        }
        else if (hovered)
        {
            background = new Color32(123, 57, 64, 255);
        }
        else if (accent)
        {
            background = Crimson;
        }

        Fill(rect, background);

        // 按钮顶部细微高光
        Fill(
            new Rect(
                rect.x + 6,
                rect.y + 5,
                rect.width - 12,
                2
            ),
            Color.Lerp(background, Color.white, 0.07f)
        );

        // 按钮底部暗部
        Fill(
            new Rect(
                rect.x + 6,
                rect.yMax - 7,
                rect.width - 12,
                3
            ),
            Color.Lerp(background, Color.black, 0.35f)
        );

        DrawFrame(
            rect,
            available
                ? hovered ? Highlight : Gold
                : Muted
        );
    }


    // 绘制阶梯状切角矩形
    private static void DrawOutline(
        Rect rect,
        Color color,
        float thickness,
        float corner
    )
    {
        if (rect.width <= 0 || rect.height <= 0)
            return;

        Fill(
            new Rect(
                rect.x + corner,
                rect.y,
                rect.width - corner * 2,
                thickness
            ),
            color
        );

        Fill(
            new Rect(
                rect.x + corner,
                rect.yMax - thickness,
                rect.width - corner * 2,
                thickness
            ),
            color
        );

        Fill(
            new Rect(
                rect.x,
                rect.y + corner,
                thickness,
                rect.height - corner * 2
            ),
            color
        );

        Fill(
            new Rect(
                rect.xMax - thickness,
                rect.y + corner,
                thickness,
                rect.height - corner * 2
            ),
            color
        );

        float half = corner * 0.5f;

        Fill(
            new Rect(
                rect.x + half,
                rect.y + half,
                half,
                thickness
            ),
            color
        );

        Fill(
            new Rect(
                rect.xMax - corner,
                rect.y + half,
                half,
                thickness
            ),
            color
        );

        Fill(
            new Rect(
                rect.x + half,
                rect.yMax - half - thickness,
                half,
                thickness
            ),
            color
        );

        Fill(
            new Rect(
                rect.xMax - corner,
                rect.yMax - half - thickness,
                half,
                thickness
            ),
            color
        );
    }


    private static void DrawCorner(
        float x,
        float y,
        Color color
    )
    {
        Fill(new Rect(x, y, 3, 3), color);
    }


    private static Rect Inset(Rect rect, float amount)
    {
        return new Rect(
            rect.x + amount,
            rect.y + amount,
            rect.width - amount * 2,
            rect.height - amount * 2
        );
    }
}