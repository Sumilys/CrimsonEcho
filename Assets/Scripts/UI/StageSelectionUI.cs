using System;
using System.Collections.Generic;
using UnityEngine;

// 关卡地图界面：保留原有关卡及存档系统
[DisallowMultipleComponent]
public class StageSelectionUI : MonoBehaviour
{
    [Header("References")]
    [SerializeField] private StageDatabase database;

    [Header("Map Appearance")]
    [SerializeField] private Texture2D mapBackground;
    [SerializeField] private StageArtwork[] stageArtworks;

    [Header("Map Node Positions")]

    [SerializeField]
    private StageNodePosition[] stageNodePositions;

    // 单独配置每个关卡在地图上的位置
    [Serializable]
    private class StageNodePosition
    {
        public StageDefinition stage;

        // 使用0到1之间的地图相对坐标
        public Vector2 position =
            new Vector2(0.5f, 0.5f);
    }

    // 通过已有的 StageDefinition 绑定关卡预览图
    [Serializable]
    private class StageArtwork
    {
        public StageDefinition stage;
        public Texture2D image;
    }

    private PlayerSaveData saveData;
    private CampaignProgressData campaignProgress;
    private StageDefinition selectedStage;
    private string statusMessage = "";
    private bool isTransitioning;

    private readonly List<int> chapters = new List<int>();
    private readonly List<StageDefinition> stages = new List<StageDefinition>();
    private readonly List<StageDefinition> chapterStages = new List<StageDefinition>();
    private int chapterIndex;
    private int mapPage;
    private const int NodesPerPage = 6;
    private Vector2 descriptionScroll;

    private static readonly Color Background =
    new Color32(19, 19, 21, 255);

    private static readonly Color Panel =
        new Color32(29, 28, 30, 255);

    private static readonly Color Gold =
        new Color32(192, 164, 119, 255);

    private static readonly Color Crimson =
        new Color32(107, 49, 56, 255);

    private static readonly Color Ink =
        new Color32(224, 213, 194, 255);

    private static readonly Color Muted =
        new Color32(128, 124, 119, 255);

    private static readonly Color Green =
        new Color32(139, 166, 126, 255);
    private GUIStyle labelStyle;
    [Header("UI Font")]
    [SerializeField]
    private Font pixelFont;
    private GUIStyle buttonStyle;

    private void Start()
    {
        Time.timeScale = 1f;
        LoadPlayerData();
    }

    private void LoadPlayerData()
    {
        saveData = SaveSystem.Load();
        if (saveData == null)
        {
            statusMessage = "No valid player save found.";
            return;
        }

        campaignProgress = saveData.campaignProgressData != null
            ? saveData.campaignProgressData.Clone()
            : new CampaignProgressData();

        if (database == null)
        {
            statusMessage = "Stage Database Missing.";
            return;
        }

        // 只显示数据库已经登记的关卡，并按章节和编号排序
        foreach (StageDefinition stage in database.Stages)
        {
            if (stage == null) continue;
            stages.Add(stage);
            if (!chapters.Contains(stage.chapterNumber))
                chapters.Add(stage.chapterNumber);
        }

        stages.Sort((a, b) =>
        {
            int c = a.chapterNumber.CompareTo(b.chapterNumber);
            return c != 0 ? c : a.stageNumber.CompareTo(b.stageNumber);
        });
        chapters.Sort();

        foreach (StageDefinition stage in stages)
        {
            if (StageUnlockCalculator.IsUnlocked(stage, campaignProgress))
            {
                selectedStage = stage;
                break;
            }
        }

        if (selectedStage != null)
            chapterIndex = chapters.IndexOf(selectedStage.chapterNumber);

        RefreshChapter();
        if (selectedStage != null)
            mapPage = Mathf.Max(0, chapterStages.IndexOf(selectedStage) / NodesPerPage);

        if (stages.Count == 0)
            statusMessage = "No stages registered.";
        Debug.Log($"Stage Selection Loaded | Lv.{saveData.level} | Class: {saveData.characterClass}");
    }

    private void RefreshChapter()
    {
        chapterStages.Clear();
        mapPage = 0;
        if (chapters.Count == 0) return;
        foreach (StageDefinition stage in stages)
            if (stage.chapterNumber == chapters[chapterIndex])
                chapterStages.Add(stage);
    }

    private void ChangeChapter(int offset)
    {
        int next = chapterIndex + offset;
        if (next < 0 || next >= chapters.Count || isTransitioning) return;
        chapterIndex = next;
        selectedStage = null;
        descriptionScroll = Vector2.zero;
        statusMessage = "";
        RefreshChapter();
        foreach (StageDefinition stage in chapterStages)
        {
            if (StageUnlockCalculator.IsUnlocked(stage, campaignProgress))
            {
                selectedStage = stage;
                mapPage = chapterStages.IndexOf(stage) / NodesPerPage;
                break;
            }
        }
    }

    private void ChangePage(int offset)
    {
        int next = mapPage + offset;
        if (next < 0 || next >= PageCount || isTransitioning) return;
        mapPage = next;
        selectedStage = null;
        descriptionScroll = Vector2.zero;
        statusMessage = "";
        int end = Mathf.Min(chapterStages.Count, (mapPage + 1) * NodesPerPage);
        for (int i = mapPage * NodesPerPage; i < end; i++)
        {
            if (StageUnlockCalculator.IsUnlocked(chapterStages[i], campaignProgress))
            {
                selectedStage = chapterStages[i];
                break;
            }
        }
    }

    private int PageCount => Mathf.Max(1,
        Mathf.CeilToInt(chapterStages.Count / (float)NodesPerPage));

    // 保留现有公开接口；锁定关卡只能查看情报，不能进入备战
    public void SelectStage(StageDefinition stage)
    {
        if (stage == null || saveData == null || isTransitioning) return;
        if (!StageUnlockCalculator.IsUnlocked(stage, campaignProgress))
        {
            statusMessage = "This stage is locked.";
            return;
        }
        selectedStage = stage;
        descriptionScroll = Vector2.zero;
        statusMessage = $"Selected: {stage.stageName}";
    }

    private void InspectStage(StageDefinition stage)
    {
        if (StageUnlockCalculator.IsUnlocked(stage, campaignProgress))
            SelectStage(stage);
        else
        {
            selectedStage = stage;
            descriptionScroll = Vector2.zero;
            statusMessage = "This stage is locked.";
        }
    }

    public void OpenPreparation()
    {
        if (selectedStage == null || saveData == null || isTransitioning) return;
        if (!StageUnlockCalculator.IsUnlocked(selectedStage, campaignProgress))
        {
            statusMessage = "This stage is locked.";
            return;
        }
        isTransitioning = true;
        if (!AdventureSession.SelectStage(selectedStage, campaignProgress))
        {
            isTransitioning = false;
            statusMessage = "Failed to open preparation.";
        }
    }

    public void ReturnToMainMenu()
    {
        if (isTransitioning) return;
        isTransitioning = true;
        if (!AdventureSession.ReturnToMainMenu())
        {
            isTransitioning = false;
            statusMessage = "Failed to return to main menu.";
        }
    }

    private void OnGUI()
    {
        float scale = Mathf.Min(Screen.width / 1280f, Screen.height / 720f);
        if (scale <= 0f) return;
        Matrix4x4 oldMatrix = GUI.matrix;
        Color oldColor = GUI.color;
        Color oldContent = GUI.contentColor;
        Color oldBackground = GUI.backgroundColor;
        bool oldEnabled = GUI.enabled;

        try
        {
            GUI.matrix = Matrix4x4.identity;
            GUI.color = Color.white;
            GUI.contentColor = Color.white;
            GUI.backgroundColor = Color.white;
            GUI.enabled = true;
            Fill(new Rect(0, 0, Screen.width, Screen.height), Background);
            GUI.matrix = Matrix4x4.TRS(
                new Vector3((Screen.width - 1280f * scale) / 2f,
                    (Screen.height - 720f * scale) / 2f, 0f),
                Quaternion.identity, new Vector3(scale, scale, 1f));

            if (labelStyle == null)
            {
                labelStyle = new GUIStyle(GUI.skin.label);
                if (pixelFont != null)
                {
                    labelStyle.font = pixelFont;
                }
                labelStyle.clipping = TextClipping.Clip;
                buttonStyle = new GUIStyle(GUIStyle.none);
            }

            Fill(new Rect(0, 0, 1280, 720), Background);
            Text(new Rect(35, 22, 226, 42), "CRIMSON ECHO", 23, Crimson, true);
            Fill(new Rect(268, 28, 1, 30), Gold);
            Text(new Rect(284, 22, 460, 42), "WORLD MAP", 30, Gold, true);
            if (saveData != null)
                Text(new Rect(780, 22, 460, 42),
                    $"{saveData.characterClass}  |  Lv.{saveData.level}", 20, Ink,
                    false, TextAnchor.MiddleRight);
            Fill(new Rect(35, 73, 1210, 1), Gold);

            if (saveData != null)
            {
                DrawMap();
                DrawDetails();
            }

            if (Button(new Rect(35, 645, 205, 50), "BACK", true))
                ReturnToMainMenu();
            Text(new Rect(255, 645, 590, 50), statusMessage, 17, Gold);
            bool canEnter = selectedStage != null && saveData != null &&
                StageUnlockCalculator.IsUnlocked(selectedStage, campaignProgress);
            if (Button(new Rect(864, 645, 381, 50),
                "ENTER PREPARATION", canEnter, true))
                OpenPreparation();
        }
        finally
        {
            GUI.matrix = oldMatrix;
            GUI.color = oldColor;
            GUI.contentColor = oldContent;
            GUI.backgroundColor = oldBackground;
            GUI.enabled = oldEnabled;
        }
    }

    private void Fill(Rect rect, Color color)
    {
        Color old = GUI.color;
        GUI.color = color;
        GUI.DrawTexture(rect, Texture2D.whiteTexture);
        GUI.color = old;
    }

    private void Frame(Rect rect, Color color)
    {
        // 使用统一的暗金属像素边框
        CrimsonUITheme.DrawFrame(rect, color);

        Fill(new Rect(rect.x, rect.y, rect.width, 1), color);
        Fill(new Rect(rect.x, rect.yMax - 1, rect.width, 1), color);
        Fill(new Rect(rect.x, rect.y, 1, rect.height), color);
        Fill(new Rect(rect.xMax - 1, rect.y, 1, rect.height), color);
    }

    private void Text(Rect rect, string value, int size, Color color,
        bool bold = false, TextAnchor alignment = TextAnchor.MiddleLeft)
    {
        labelStyle.fontSize = size;
        labelStyle.fontStyle = bold ? FontStyle.Bold : FontStyle.Normal;
        labelStyle.alignment = alignment;
        labelStyle.wordWrap = false;
        labelStyle.normal.textColor = color;
        GUI.Label(rect, value, labelStyle);
    }

    private bool Button(
    Rect rect,
    string caption,
    bool available,
    bool accent = false)
    {
        bool old = GUI.enabled;

        bool active =
            old && available && !isTransitioning;

        bool hover =
            active &&
            rect.Contains(Event.current.mousePosition);

        bool pressed =
            hover && GUIUtility.hotControl != 0;

        // 使用统一按钮美术样式
        CrimsonUITheme.DrawButton(
            rect,
            active,
            hover,
            pressed,
            accent
        );

        GUI.enabled = active;

        bool clicked = GUI.Button(
            rect,
            GUIContent.none,
            buttonStyle
        );

        GUI.enabled = old;

        Text(
            rect,
            caption,
            18,
            active ? Ink : Muted,
            true,
            TextAnchor.MiddleCenter
        );

        return active && clicked;
    }

    private void DrawMap()
    {
        Rect panel = new Rect(35, 92, 805, 532);
        Fill(panel, Panel);
        Frame(panel, Gold);

        if (Button(new Rect(50, 105, 45, 38), "<", chapterIndex > 0))
            ChangeChapter(-1);
        Text(new Rect(105, 105, 660, 38),
            chapters.Count > 0 ? $"CHAPTER {chapters[chapterIndex]:D2}" : "NO CHAPTERS",
            23, Gold, true, TextAnchor.MiddleCenter);
        if (Button(new Rect(780, 105, 45, 38), ">", chapterIndex + 1 < chapters.Count))
            ChangeChapter(1);

        // 地图底图为空时使用低饱和度占位背景
        Rect map = new Rect(50, 155, 775, 409);
        Fill(map, new Color32(36, 39, 35, 255));
        if (mapBackground != null)
        {
            GUI.DrawTexture(map, mapBackground, ScaleMode.ScaleAndCrop);
            Fill(map, new Color(0.03f, 0.03f, 0.04f, 0.18f));
        }
        Frame(map, new Color32(101, 91, 72, 255));

        int start = mapPage * NodesPerPage;
        int count = Mathf.Min(NodesPerPage, chapterStages.Count - start);
        // 蛇形节点布局只是章节导航，不代表实际地图路线或解锁关系
        for (int i = 0; i < count - 1; i++)
        {
            Vector2 a = NodePosition(i);
            Vector2 b = NodePosition(i + 1);
            DrawLine(a, b, new Color32(126, 112, 87, 255));
        }

        for (int i = 0; i < count; i++)
            DrawNode(chapterStages[start + i], NodePosition(i));

        Text(new Rect(61, 570, 570, 40), "CLEARED   /   AVAILABLE   /   LOCKED",
            15, Muted);
        if (Button(new Rect(650, 574, 40, 36), "<", mapPage > 0))
            ChangePage(-1);
        Text(new Rect(694, 574, 80, 36), $"{mapPage + 1}/{PageCount}", 17,
            Ink, true, TextAnchor.MiddleCenter);
        if (Button(new Rect(780, 574, 40, 36), ">", mapPage + 1 < PageCount))
            ChangePage(1);
    }

    private Vector2 NodePosition(int index)
    {
        // 当前页面实际对应的关卡
        int stageIndex =
            mapPage * NodesPerPage + index;

        if (stageIndex >= 0 &&
            stageIndex < chapterStages.Count &&
            stageNodePositions != null)
        {
            StageDefinition stage =
                chapterStages[stageIndex];

            foreach (StageNodePosition entry
                in stageNodePositions)
            {
                if (entry == null ||
                    entry.stage != stage)
                {
                    continue;
                }

                // 将相对坐标转换为地图UI坐标
                return new Vector2(
                    Mathf.Lerp(
                        130f,
                        745f,
                        Mathf.Clamp01(entry.position.x)
                    ),
                    Mathf.Lerp(
                        205f,
                        485f,
                        Mathf.Clamp01(entry.position.y)
                    )
                );
            }
        }

        // 未配置位置的关卡采用默认路线
        switch (index)
        {
            case 0:
                return new Vector2(165f, 340f);

            case 1:
                return new Vector2(395f, 230f);

            case 2:
                return new Vector2(680f, 340f);

            case 3:
                return new Vector2(680f, 475f);

            case 4:
                return new Vector2(395f, 430f);

            case 5:
                return new Vector2(165f, 475f);

            default:
                return new Vector2(395f, 340f);
        }
    }

    private void DrawLine(
    Vector2 a,
    Vector2 b,
    Color color)
    {
        // 使用曲线路径连接关卡节点
        Vector2 control =
            (a + b) * 0.5f;

        control.y += 35f;

        int steps = Mathf.Max(
            4,
            Mathf.CeilToInt(
                Vector2.Distance(a, b) / 12f
            )
        );

        for (int i = 0; i <= steps; i++)
        {
            float t = i / (float)steps;
            float u = 1f - t;

            Vector2 p =
                u * u * a +
                2f * u * t * control +
                t * t * b;

            // 路线阴影
            Fill(
                new Rect(
                    p.x - 3f,
                    p.y - 2f,
                    7f,
                    6f
                ),
                new Color32(15, 15, 16, 160)
            );

            // 暗金色路线
            Fill(
                new Rect(
                    p.x - 2f,
                    p.y - 1f,
                    5f,
                    3f
                ),
                color
            );
        }
    }

    private void DrawNode(
    StageDefinition stage,
    Vector2 center)
    {
        bool unlocked =
            StageUnlockCalculator.IsUnlocked(
                stage,
                campaignProgress
            );

        bool cleared =
            campaignProgress.IsCleared(
                stage.stageId
            );

        bool selected =
            selectedStage == stage;

        // 节点主体及名称区域
        Rect node = new Rect(
            center.x - 30f,
            center.y - 30f,
            60f,
            60f
        );

        Rect nameRect = new Rect(
            center.x - 76f,
            center.y + 38f,
            152f,
            30f
        );

        Rect hitRect = Rect.MinMaxRect(
            nameRect.xMin,
            node.yMin,
            nameRect.xMax,
            nameRect.yMax
        );

        bool hover =
            !isTransitioning &&
            hitRect.Contains(
                Event.current.mousePosition
            );

        // 根据关卡状态选择颜色
        Color edge = selected
            ? Gold
            : cleared
                ? Green
                : unlocked
                    ? Gold
                    : Muted;

        Color body = selected
            ? Crimson
            : cleared
                ? new Color32(42, 63, 48, 255)
                : unlocked
                    ? new Color32(57, 48, 35, 255)
                    : new Color32(32, 32, 34, 255);

        if (hover)
        {
            body = Color.Lerp(
                body,
                Gold,
                0.15f
            );
        }

        // 选中节点外围高亮
        if (selected || hover)
        {
            Frame(
                new Rect(
                    node.x - 5f,
                    node.y - 5f,
                    node.width + 10f,
                    node.height + 10f
                ),
                new Color(
                    Gold.r,
                    Gold.g,
                    Gold.b,
                    0.55f
                )
            );
        }

        // 节点阴影
        Fill(
            new Rect(
                node.x + 3f,
                node.y + 5f,
                node.width,
                node.height
            ),
            new Color32(10, 10, 12, 150)
        );

        // 绘制切角式节点主体
        const int corner = 9;

        Fill(
            new Rect(
                node.x + corner,
                node.y,
                node.width - corner * 2,
                node.height
            ),
            edge
        );

        Fill(
            new Rect(
                node.x,
                node.y + corner,
                node.width,
                node.height - corner * 2
            ),
            edge
        );

        Fill(
            new Rect(
                node.x + corner,
                node.y + 3f,
                node.width - corner * 2,
                node.height - 6f
            ),
            body
        );

        Fill(
            new Rect(
                node.x + 3f,
                node.y + corner,
                node.width - 6f,
                node.height - corner * 2
            ),
            body
        );

        // 关卡编号
        Text(
            new Rect(
                node.x,
                node.y + 5f,
                node.width,
                26f
            ),
            $"{stage.chapterNumber:D2}-" +
            $"{stage.stageNumber:D2}",
            17,
            unlocked ? Ink : Muted,
            true,
            TextAnchor.MiddleCenter
        );

        // 节点状态
        string stateMarker = cleared
            ? "CLEAR"
            : unlocked
                ? "OPEN"
                : "LOCKED";

        Text(
            new Rect(
                node.x,
                node.y + 31f,
                node.width,
                21f
            ),
            stateMarker,
            10,
            edge,
            true,
            TextAnchor.MiddleCenter
        );

        // 关卡名称底板
        Fill(
            nameRect,
            new Color32(19, 19, 21, 235)
        );

        Frame(nameRect, edge);

        Text(
            nameRect,
            stage.stageName,
            14,
            unlocked ? Ink : Muted,
            false,
            TextAnchor.MiddleCenter
        );

        // 保留原来的关卡点击逻辑
        bool old = GUI.enabled;

        GUI.enabled =
            old && !isTransitioning;

        bool clicked = GUI.Button(
            hitRect,
            GUIContent.none,
            buttonStyle
        );

        GUI.enabled = old;

        if (clicked &&
            old &&
            !isTransitioning)
        {
            InspectStage(stage);
        }
    }

    private Texture2D GetArtwork(StageDefinition stage)
    {
        if (stageArtworks == null) return null;
        foreach (StageArtwork art in stageArtworks)
            if (art != null && art.stage == stage)
                return art.image;
        return null;
    }

    private void DrawDetails()
    {
        Rect panel = new Rect(860, 92, 385, 532);
        Fill(panel, Panel);
        Frame(panel, Gold);

        if (selectedStage == null)
        {
            Text(new Rect(877, 115, 350, 50), "SELECT A STAGE", 22, Gold, true);
            return;
        }

        bool unlocked = StageUnlockCalculator.IsUnlocked(selectedStage, campaignProgress);
        bool cleared = campaignProgress.IsCleared(selectedStage.stageId);
        Rect preview = new Rect(875, 108, 355, 180);
        Fill(preview, new Color32(43, 39, 44, 255));
        Texture2D art = GetArtwork(selectedStage);
        if (art != null)
            GUI.DrawTexture(preview, art, ScaleMode.ScaleAndCrop);
        else
            Text(preview, "STAGE PREVIEW", 19, Muted, true, TextAnchor.MiddleCenter);
        Frame(preview, Gold);

        // 关卡名称支持换行，长描述可滚动
        GUIStyle heading = new GUIStyle(labelStyle);
        heading.fontSize = 26;
        heading.fontStyle = FontStyle.Bold;
        heading.alignment = TextAnchor.UpperLeft;
        heading.wordWrap = true;
        heading.normal.textColor = Gold;
        GUI.Label(new Rect(875, 300, 355, 68), selectedStage.stageName, heading);

        Text(new Rect(875, 370, 355, 28),
            $"Chapter {selectedStage.chapterNumber} - Stage {selectedStage.stageNumber}", 17, Ink);
        Text(new Rect(875, 402, 355, 30),
            $"Recommended Lv. {selectedStage.recommendedLevel}", 18, Ink);
        Fill(new Rect(875, 440, 355, 1), Gold);

        GUIStyle desc = new GUIStyle(labelStyle);
        desc.fontSize = 17;
        desc.fontStyle = FontStyle.Normal;
        desc.alignment = TextAnchor.UpperLeft;
        desc.wordWrap = true;
        desc.normal.textColor = Ink;
        string description = selectedStage.description ?? "";
        float height = Mathf.Max(112, desc.CalcHeight(new GUIContent(description), 330));
        descriptionScroll = GUI.BeginScrollView(new Rect(875, 450, 355, 112),
            descriptionScroll, new Rect(0, 0, 330, height));
        GUI.Label(new Rect(0, 0, 330, height), description, desc);
        GUI.EndScrollView();

        Text(new Rect(875, 576, 355, 34),
            cleared ? "CLEARED" : unlocked ? "AVAILABLE" : "LOCKED",
            20, cleared ? Green : unlocked ? Gold : Muted, true);
    }
}
